<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role->value,
            'status' => $this->status->value,
            'customer' => $this->when(
                $this->resource->relationLoaded('customer'),
                fn () => $this->customer ? [
                    'id' => $this->customer->id,
                    'phone' => $this->customer->phone,
                    'address_line_1' => $this->customer->address_line_1,
                    'address_line_2' => $this->customer->address_line_2,
                    'city' => $this->customer->city,
                    'state' => $this->customer->state,
                    'postal_code' => $this->customer->postal_code,
                    'country' => $this->customer->country,
                ] : null
            ),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
