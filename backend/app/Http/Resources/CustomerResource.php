<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->user->name,
            'email' => $this->user->email,
            'status' => $this->user->status->value,
            'phone' => $this->phone,
            'address' => [
                'address_line_1' => $this->address_line_1,
                'address_line_2' => $this->address_line_2,
                'city' => $this->city,
                'state' => $this->state,
                'postal_code' => $this->postal_code,
                'country' => $this->country,
            ],
            'orders_count' => (int) ($this->orders_count ?? 0),
            'total_spent' => number_format((float) ($this->total_spent ?? 0), 2, '.', ''),
            'last_order_at' => $this->last_order_at,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
