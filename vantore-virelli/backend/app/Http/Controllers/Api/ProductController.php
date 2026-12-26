<?php

namespace App\Http\Controllers\Api;

use App\Enums\CatalogStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ProductIndexRequest;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(ProductIndexRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $query = Product::query()->active()->with('category');

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['category'])) {
            $category = ctype_digit($filters['category'])
                ? Category::query()->findOrFail((int) $filters['category'])
                : Category::query()->where('slug', $filters['category'])->firstOrFail();
            $categoryIds = $category->descendantIds()->prepend($category->id);
            $query->whereIn('category_id', $categoryIds);
        }

        if (! empty($filters['gender'])) {
            $query->where('gender', $filters['gender']);
        }

        if (! empty($filters['product_type'])) {
            $query->where('product_type', $filters['product_type']);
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

        $products = $query->paginate($filters['per_page'] ?? 12)->withQueryString();

        return response()->json([
            'success' => true,
            'data' => ProductResource::collection($products->getCollection())->resolve($request),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
            'links' => [
                'first' => $products->url(1),
                'last' => $products->url($products->lastPage()),
                'prev' => $products->previousPageUrl(),
                'next' => $products->nextPageUrl(),
            ],
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('status', CatalogStatus::ACTIVE->value)
            ->with('category')
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => (new ProductResource($product))->resolve($request),
        ]);
    }
}
