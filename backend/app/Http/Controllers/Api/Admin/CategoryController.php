<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $categories = Category::query()
            ->whereNull('parent_id')
            ->with('childrenRecursive')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => CategoryResource::collection($categories)->resolve($request),
        ]);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $this->authorize('create', Category::class);
        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? $this->uniqueSlug($data['name']);
        $data['sort_order'] = $data['sort_order'] ?? 0;
        $category = Category::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Category created.',
            'data' => (new CategoryResource($category))->resolve($request),
        ], 201);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $this->authorize('update', $category);
        $data = $request->validated();

        if (array_key_exists('parent_id', $data) && $data['parent_id'] !== null) {
            if ($category->descendantIds()->contains((int) $data['parent_id'])) {
                throw ValidationException::withMessages([
                    'parent_id' => ['A category cannot be moved below one of its descendants.'],
                ]);
            }
        }

        $category->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Category updated.',
            'data' => (new CategoryResource($category->refresh()))->resolve($request),
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        $this->authorize('delete', $category);

        if ($category->children()->exists() || $category->products()->withTrashed()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Move or remove this category’s children and products before deleting it.',
            ], 409);
        }

        $category->delete();

        return response()->json(null, 204);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'category';
        $slug = $base;
        $counter = 2;

        while (Category::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }
}
