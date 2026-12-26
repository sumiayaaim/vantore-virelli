<?php

namespace App\Http\Requests;

use App\Enums\Gender;
use App\Enums\ProductType;
use Illuminate\Validation\Rule;

class ProductIndexRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:160'],
            'gender' => ['nullable', Rule::enum(Gender::class)],
            'product_type' => ['nullable', Rule::enum(ProductType::class)],
            'featured' => ['nullable', Rule::in([true, false, 1, 0, '1', '0', 'true', 'false'])],
            'sort' => ['nullable', Rule::in(['newest', 'price_asc', 'price_desc', 'name_asc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:24'],
        ];
    }
}
