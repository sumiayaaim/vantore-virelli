<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CartCheckoutApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_calculates_server_side_totals_decrements_stock_and_clears_cart(): void
    {
        $user = $this->customerUser();
        $product = Product::factory()->create([
            'category_id' => Category::factory()->create()->id,
            'price' => '150.00',
            'sale_price' => '120.00',
            'stock_quantity' => 10,
            'status' => 'active',
        ]);
        Sanctum::actingAs($user, ['customer']);

        $this->postJson('/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])->assertCreated()->assertJsonPath('data.subtotal', '240.00');

        $response = $this->postJson('/api/orders', array_merge($this->checkoutPayload(), [
            'total_amount' => '1.00',
        ]));

        $response
            ->assertCreated()
            ->assertJsonPath('data.subtotal_amount', '240.00')
            ->assertJsonPath('data.total_amount', '240.00')
            ->assertJsonPath('data.items.0.unit_price', '120.00');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 8]);
        $this->assertDatabaseCount('cart_items', 0);
        $this->assertDatabaseHas('orders', ['customer_id' => $user->customer->id, 'total_amount' => '240.00']);
    }

    public function test_customer_cannot_view_another_customers_order(): void
    {
        $owner = $this->customerUser();
        $other = $this->customerUser();
        $product = Product::factory()->create(['stock_quantity' => 5, 'status' => 'active']);

        Sanctum::actingAs($owner, ['customer']);
        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 1])->assertCreated();
        $orderId = $this->postJson('/api/orders', $this->checkoutPayload())->assertCreated()->json('data.id');

        Sanctum::actingAs($other, ['customer']);
        $this->getJson("/api/orders/{$orderId}")->assertForbidden();
    }

    private function customerUser(): User
    {
        $user = User::factory()->create();
        $customer = $user->customer()->create();
        $customer->cart()->create();

        return $user->load('customer');
    }

    private function checkoutPayload(): array
    {
        return [
            'customer_name' => 'Ayla Virelli',
            'customer_email' => 'ayla@example.com',
            'customer_phone' => '+92 300 1234567',
            'shipping_address_line_1' => 'Block 5, Clifton',
            'shipping_city' => 'Karachi',
            'shipping_country' => 'Pakistan',
            'payment_method' => 'cash_on_delivery',
        ];
    }
}
