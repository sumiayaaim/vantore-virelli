<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    public function checkout(Customer $customer, array $data): Order
    {
        return DB::transaction(function () use ($customer, $data): Order {
            /** @var Cart $cart */
            $cart = Cart::query()
                ->where('customer_id', $customer->id)
                ->lockForUpdate()
                ->firstOrCreate(['customer_id' => $customer->id]);

            $cartItems = CartItem::query()
                ->where('cart_id', $cart->id)
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Your cart is empty.'],
                ]);
            }

            $products = Product::query()
                ->active()
                ->whereIn('id', $cartItems->pluck('product_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotalCents = 0;
            $lines = [];

            foreach ($cartItems as $cartItem) {
                /** @var Product|null $product */
                $product = $products->get($cartItem->product_id);

                if (! $product) {
                    throw ValidationException::withMessages([
                        'cart' => ['One or more products are no longer available. Refresh your cart and try again.'],
                    ]);
                }

                if ($product->stock_quantity < $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => ["Only {$product->stock_quantity} unit(s) of {$product->name} remain in stock."],
                    ]);
                }

                $unitPriceCents = Money::toCents($product->effectivePrice());
                $lineTotalCents = $unitPriceCents * $cartItem->quantity;
                $subtotalCents += $lineTotalCents;
                $lines[] = [
                    'product' => $product,
                    'quantity' => $cartItem->quantity,
                    'unit_price' => Money::fromCents($unitPriceCents),
                    'line_total' => Money::fromCents($lineTotalCents),
                ];
            }

            $shippingCents = 0;
            $order = Order::create([
                'order_number' => $this->nextOrderNumber(),
                'customer_id' => $customer->id,
                'subtotal_amount' => Money::fromCents($subtotalCents),
                'shipping_amount' => Money::fromCents($shippingCents),
                'total_amount' => Money::fromCents($subtotalCents + $shippingCents),
                'status' => OrderStatus::PENDING,
                'payment_status' => 'pending',
                'payment_method' => $data['payment_method'],
                'customer_name' => $data['customer_name'],
                'customer_email' => mb_strtolower($data['customer_email']),
                'customer_phone' => $data['customer_phone'],
                'shipping_address_line_1' => $data['shipping_address_line_1'],
                'shipping_address_line_2' => $data['shipping_address_line_2'] ?? null,
                'shipping_city' => $data['shipping_city'],
                'shipping_state' => $data['shipping_state'] ?? null,
                'shipping_postal_code' => $data['shipping_postal_code'] ?? null,
                'shipping_country' => $data['shipping_country'],
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($lines as $line) {
                /** @var Product $product */
                $product = $line['product'];
                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'line_total' => $line['line_total'],
                ]);
                $product->decrement('stock_quantity', $line['quantity']);
            }

            CartItem::query()->where('cart_id', $cart->id)->delete();

            $customer->update([
                'phone' => $data['customer_phone'],
                'address_line_1' => $data['shipping_address_line_1'],
                'address_line_2' => $data['shipping_address_line_2'] ?? null,
                'city' => $data['shipping_city'],
                'state' => $data['shipping_state'] ?? null,
                'postal_code' => $data['shipping_postal_code'] ?? null,
                'country' => $data['shipping_country'],
            ]);

            return $order->load('items');
        }, 3);
    }

    private function nextOrderNumber(): string
    {
        do {
            $number = 'VV-'.now()->format('ymd').'-'.Str::upper(Str::random(7));
        } while (Order::query()->where('order_number', $number)->exists());

        return $number;
    }
}
