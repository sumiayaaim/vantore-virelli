<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrderApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_orders_and_valid_status_transition_restores_stock_on_cancellation(): void
    {
        $admin = User::factory()->admin()->create();
        $customerUser = User::factory()->create();
        $customer = $customerUser->customer()->create();
        $product = Product::factory()->create(['stock_quantity' => 7]);
        $order = Order::create([
            'order_number' => 'VV-TEST-ORDER',
            'customer_id' => $customer->id,
            'subtotal_amount' => '100.00',
            'shipping_amount' => '0.00',
            'total_amount' => '100.00',
            'status' => 'pending',
            'payment_status' => 'pending',
            'payment_method' => 'cash_on_delivery',
            'customer_name' => 'Demo Customer',
            'customer_email' => 'demo@example.com',
            'customer_phone' => '+92 300 1234567',
            'shipping_address_line_1' => 'Clifton',
            'shipping_city' => 'Karachi',
            'shipping_country' => 'Pakistan',
        ]);
        $order->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'product_sku' => $product->sku,
            'quantity' => 2,
            'unit_price' => '50.00',
            'line_total' => '100.00',
        ]);

        Sanctum::actingAs($admin, ['admin']);
        $this->getJson('/api/admin/orders?per_page=100')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock_quantity' => 9]);
    }

    public function test_invalid_order_transition_returns_conflict(): void
    {
        $admin = User::factory()->admin()->create();
        $customerUser = User::factory()->create();
        $customer = $customerUser->customer()->create();
        $order = Order::create([
            'order_number' => 'VV-COMPLETE-ORDER',
            'customer_id' => $customer->id,
            'subtotal_amount' => '100.00',
            'shipping_amount' => '0.00',
            'total_amount' => '100.00',
            'status' => 'completed',
            'payment_status' => 'paid',
            'payment_method' => 'cash_on_delivery',
            'customer_name' => 'Demo Customer',
            'customer_email' => 'demo@example.com',
            'customer_phone' => '+92 300 1234567',
            'shipping_address_line_1' => 'Clifton',
            'shipping_city' => 'Karachi',
            'shipping_country' => 'Pakistan',
        ]);

        Sanctum::actingAs($admin, ['admin']);
        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
            ->assertConflict();
    }
}
