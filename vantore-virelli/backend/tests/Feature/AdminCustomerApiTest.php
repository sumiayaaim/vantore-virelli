<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCustomerApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_customer_profiles_with_order_summary(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->create(['name' => 'Ayla Virelli', 'email' => 'ayla@example.com']);
        $customer = $user->customer()->create(['phone' => '+92 300 1234567', 'city' => 'Karachi']);
        Order::create([
            'order_number' => 'VV-CUSTOMER-001',
            'customer_id' => $customer->id,
            'subtotal_amount' => '250.00',
            'shipping_amount' => '0.00',
            'total_amount' => '250.00',
            'status' => 'completed',
            'payment_status' => 'paid',
            'payment_method' => 'cash_on_delivery',
            'customer_name' => 'Ayla Virelli',
            'customer_email' => 'ayla@example.com',
            'customer_phone' => '+92 300 1234567',
            'shipping_address_line_1' => 'Clifton',
            'shipping_city' => 'Karachi',
            'shipping_country' => 'Pakistan',
        ]);

        Sanctum::actingAs($admin, ['admin']);

        $this->getJson('/api/admin/customers?search=ayla&per_page=100')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.email', 'ayla@example.com')
            ->assertJsonPath('data.0.orders_count', 1)
            ->assertJsonPath('data.0.total_spent', '250.00');
    }

    public function test_customer_cannot_view_admin_customer_list(): void
    {
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->getJson('/api/admin/customers')->assertForbidden();
    }
}
