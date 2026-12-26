<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminProductIndexRequest;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class ProductController extends Controller
{
    public function index(AdminProductIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = Product::query()->with('category');

        if ($request->boolean('with_trashed')) {
            $query->withTrashed();
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['category'])) {
            $category = ctype_digit($filters['category'])
                ? Category::query()->findOrFail((int) $filters['category'])
                : Category::query()->where('slug', $filters['category'])->firstOrFail();
            $query->whereIn('category_id', $category->descendantIds()->prepend($category->id));
        }

        foreach (['gender', 'product_type', 'status'] as $field) {
            if (! empty($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }

        if (array_key_exists('featured', $filters)) {
            $query->where('is_featured', $request->boolean('featured'));
        }

        match ($filters['sort'] ?? 'newest') {
            'price_asc' => $query->orderByRaw('COALESCE(sale_price, price) ASC'),
            'price_desc' => $query->orderByRaw('COALESCE(sale_price, price) DESC'),
            'name_asc' => $query->orderBy('name'),
            default => $query->latest(),
        };

        $products = $query->paginate($filters['per_page'] ?? 20)->withQueryString();

        return response()->json([
            'success' => true,
            'data' => ProductResource::collection($products->getCollection())->resolve($request),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    public function show(Request $request, Product $product): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => (new ProductResource($product->load('category')))->resolve($request),
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $this->authorize('create', Product::class);
        $validated = $request->validated();
        $path = $request->file('image')->store('products', 'public');

        try {
            $data = Arr::except($validated, ['image']);
            $data['image'] = $path;
            $data['slug'] = $data['slug'] ?? $this->uniqueSlug($data['name']);
            $data['sku'] = Str::upper($data['sku']);
            $data['is_featured'] = (bool) ($data['is_featured'] ?? false);
            $product = Product::create($data)->load('category');
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($path);
            throw $exception;
        }

        return response()->json([
            'success' => true,
            'message' => 'Product created.',
            'data' => (new ProductResource($product))->resolve($request),
        ], 201);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $this->authorize('update', $product);
        $validated = $request->validated();
        $oldImage = $product->image;
        $newImage = $request->hasFile('image')
            ? $request->file('image')->store('products', 'public')
            : null;

        try {
            $data = Arr::except($validated, ['image']);
            if ($newImage) {
                $data['image'] = $newImage;
            }
            if (isset($data['sku'])) {
                $data['sku'] = Str::upper($data['sku']);
            }
            $product->update($data);
        } catch (Throwable $exception) {
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }
            throw $exception;
        }

        if ($newImage && ! Str::startsWith((string) $oldImage, ['http://', 'https://'])) {
            Storage::disk('public')->delete($oldImage);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product updated.',
            'data' => (new ProductResource($product->refresh()->load('category')))->resolve($request),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $this->authorize('delete', $product);
        $product->delete();

        return response()->json(null, 204);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'product';
        $slug = $base;
        $counter = 2;

        while (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }
}
