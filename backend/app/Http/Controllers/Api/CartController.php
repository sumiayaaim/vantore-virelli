<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\AddCartItemRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $cart = $this->cartFor($request)->load('items.product.category');

        return response()->json([
            'success' => true,
            'data' => (new CartResource($cart))->resolve($request),
        ]);
    }

    public function store(AddCartItemRequest $request): JsonResponse
    {
        $data = $request->validated();
        $cart = $this->cartFor($request);
        $created = false;

        DB::transaction(function () use ($cart, $data, &$created): void {
            $lockedCart = Cart::query()->lockForUpdate()->findOrFail($cart->id);
            $product = Product::query()->active()->lockForUpdate()->find($data['product_id']);

            if (! $product) {
                throw ValidationException::withMessages([
                    'product_id' => ['This product is not available.'],
                ]);
            }

            $item = CartItem::query()
                ->where('cart_id', $lockedCart->id)
                ->where('product_id', $product->id)
                ->lockForUpdate()
                ->first();
            $quantity = ($item?->quantity ?? 0) + $data['quantity'];

            if ($quantity > 99) {
                throw ValidationException::withMessages([
                    'quantity' => ['A cart line cannot exceed 99 units.'],
                ]);
            }

            if ($quantity > $product->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => ["Only {$product->stock_quantity} unit(s) are available."],
                ]);
            }

            if ($item) {
                $item->update(['quantity' => $quantity]);
            } else {
                $lockedCart->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                ]);
                $created = true;
            }
        }, 3);

        $cart->load('items.product.category');

        return response()->json([
            'success' => true,
            'message' => $created ? 'Product added to cart.' : 'Cart quantity updated.',
            'data' => (new CartResource($cart))->resolve($request),
        ], $created ? 201 : 200);
    }

    public function update(UpdateCartItemRequest $request, int $cartItem): JsonResponse
    {
        $cart = $this->cartFor($request);
        $quantity = $request->validated('quantity');

        DB::transaction(function () use ($cart, $cartItem, $quantity): void {
            $item = CartItem::query()
                ->where('cart_id', $cart->id)
                ->lockForUpdate()
                ->findOrFail($cartItem);
            $product = Product::query()->active()->lockForUpdate()->find($item->product_id);

            if (! $product) {
                throw ValidationException::withMessages([
                    'product_id' => ['This product is no longer available.'],
                ]);
            }

            if ($quantity > $product->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => ["Only {$product->stock_quantity} unit(s) are available."],
                ]);
            }

            $item->update(['quantity' => $quantity]);
        }, 3);

        return response()->json([
            'success' => true,
            'message' => 'Cart updated.',
            'data' => (new CartResource($cart->load('items.product.category')))->resolve($request),
        ]);
    }

    public function destroy(Request $request, int $cartItem): JsonResponse
    {
        $cart = $this->cartFor($request);
        CartItem::query()
            ->where('cart_id', $cart->id)
            ->findOrFail($cartItem)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product removed from cart.',
            'data' => (new CartResource($cart->load('items.product.category')))->resolve($request),
        ]);
    }

    private function cartFor(Request $request): Cart
    {
        return $request->user()->customer->cart()->firstOrCreate();
    }
}
