<?php

namespace App\Http\Requests\Order;

use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'min:2', 'max:120'],
            'customer_email' => ['required', 'email:filter', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:30', 'regex:/^[0-9+()\-\s]+$/'],
            'shipping_address_line_1' => ['required', 'string', 'min:5', 'max:255'],
            'shipping_address_line_2' => ['nullable', 'string', 'max:255'],
            'shipping_city' => ['required', 'string', 'max:100'],
            'shipping_state' => ['nullable', 'string', 'max:100'],
            'shipping_postal_code' => ['nullable', 'string', 'max:30'],
            'shipping_country' => ['required', 'string', 'max:100'],
            'payment_method' => ['required', Rule::in(['cash_on_delivery'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
