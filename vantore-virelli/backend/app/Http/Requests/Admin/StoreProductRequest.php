<?php

namespace App\Http\Requests\Admin;

use App\Enums\CatalogStatus;
use App\Enums\Gender;
use App\Enums\ProductType;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'min:2', 'max:180'],
            'slug' => ['nullable', 'string', 'max:220', 'alpha_dash:ascii', 'unique:products,slug'],
            'sku' => ['required', 'string', 'max:80', 'alpha_dash:ascii', 'unique:products,sku'],
            'description' => ['required', 'string', 'min:20', 'max:20000'],
            'product_type' => ['required', Rule::enum(ProductType::class)],
            'price' => ['required', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'sale_price' => ['nullable', 'numeric', 'min:0.01', 'lt:price'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_alt' => ['nullable', 'string', 'max:180'],
            'gender' => ['required', Rule::enum(Gender::class)],
            'status' => ['required', Rule::enum(CatalogStatus::class)],
            'stock_quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
            'is_featured' => ['nullable', 'boolean'],
        ];
    }
}
