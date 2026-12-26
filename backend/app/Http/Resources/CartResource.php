<?php

namespace App\Http\Resources;

use App\Enums\CatalogStatus;
use App\Support\Money;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $items = $this->relationLoaded('items') ? $this->items : collect();
        $subtotalCents = 0;
        $itemCount = 0;

        $serializedItems = $items->map(function ($item) use (&$subtotalCents, &$itemCount): array {
            $product = $item->product;
            $available = $product !== null
                && $product->deleted_at === null
                && $product->status === CatalogStatus::ACTIVE
                && $product->stock_quantity >= $item->quantity;
            $unitPrice = $product?->effectivePrice() ?? '0.00';
            $lineTotalCents = Money::toCents($unitPrice) * $item->quantity;

            if ($available) {
                $subtotalCents += $lineTotalCents;
                $itemCount += $item->quantity;
            }

            return [
                'id' => $item->id,
                'quantity' => $item->quantity,
                'available' => $available,
                'unit_price' => $unitPrice,
                'line_total' => Money::fromCents($lineTotalCents),
                'product' => $product ? (new ProductResource($product))->resolve() : null,
            ];
        })->values();

        return [
            'id' => $this->id,
            'item_count' => $itemCount,
            'subtotal' => Money::fromCents($subtotalCents),
            'items' => $serializedItems,
        ];
    }
}
