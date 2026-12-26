<?php

namespace App\Http\Requests\Cart;

use App\Http\Requests\ApiFormRequest;

class AddCartItemRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }
}
