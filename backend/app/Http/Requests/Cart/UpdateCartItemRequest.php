<?php

namespace App\Http\Requests\Cart;

use App\Http\Requests\ApiFormRequest;

class UpdateCartItemRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }
}
