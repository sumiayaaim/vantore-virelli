<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $imageUrl = Str::startsWith((string) $this->image, ['http://', 'https://'])
            ? $this->image
            : Storage::disk('public')->url($this->image);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'description' => $this->description,
            'product_type' => $this->product_type->value,
            'gender' => $this->gender->value,
            'price' => $this->price,
            'sale_price' => $this->sale_price,
            'effective_price' => $this->effectivePrice(),
            'is_on_sale' => $this->isOnSale(),
            'image' => $imageUrl,
            'image_alt' => $this->image_alt ?: $this->name,
            'status' => $this->status->value,
            'stock_quantity' => $this->stock_quantity,
            'in_stock' => $this->stock_quantity > 0,
            'is_featured' => $this->is_featured,
            'deleted_at' => $this->deleted_at?->toISOString(),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
