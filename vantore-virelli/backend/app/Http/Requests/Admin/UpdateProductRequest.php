<?php

namespace App\Http\Requests\Admin;

use App\Enums\CatalogStatus;
use App\Enums\Gender;
use App\Enums\ProductType;
use App\Http\Requests\ApiFormRequest;
use App\Models\Product;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProductRequest extends ApiFormRequest
{
    public function rules(): array
    {
        /** @var Product $product */
        $product = $this->route('product');

        return [
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:180'],
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:220',
                'alpha_dash:ascii',
                Rule::unique('products', 'slug')->ignore($product->id),
            ],
            'sku' => [
                'sometimes',
                'required',
                'string',
                'max:80',
                'alpha_dash:ascii',
                Rule::unique('products', 'sku')->ignore($product->id),
            ],
            'description' => ['sometimes', 'required', 'string', 'min:20', 'max:20000'],
            'product_type' => ['sometimes', 'required', Rule::enum(ProductType::class)],
            'price' => ['sometimes', 'required', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'sale_price' => ['sometimes', 'nullable', 'numeric', 'min:0.01'],
            'image' => ['sometimes', 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_alt' => ['sometimes', 'nullable', 'string', 'max:180'],
            'gender' => ['sometimes', 'required', Rule::enum(Gender::class)],
            'status' => ['sometimes', 'required', Rule::enum(CatalogStatus::class)],
            'stock_quantity' => ['sometimes', 'required', 'integer', 'min:0', 'max:1000000'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Product $product */
            $product = $this->route('product');
            $price = (float) $this->input('price', $product->price);
            $salePrice = $this->has('sale_price')
                ? $this->input('sale_price')
                : $product->sale_price;

            if ($salePrice !== null && (float) $salePrice >= $price) {
                $validator->errors()->add('sale_price', 'The sale price must be lower than the regular price.');
            }
        });
    }
}
