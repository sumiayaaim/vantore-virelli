<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_and_receives_a_sanctum_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Ayla Virelli',
            'email' => 'ayla@example.com',
            'phone' => '+92 300 1234567',
            'password' => 'StrongPass123',
            'password_confirmation' => 'StrongPass123',
            'device_name' => 'store-test',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'customer')
            ->assertJsonStructure(['data' => ['token', 'token_type']]);

        $this->assertDatabaseHas('users', ['email' => 'ayla@example.com', 'role' => 'customer']);
        $user = User::query()->where('email', 'ayla@example.com')->firstOrFail();
        $this->assertDatabaseHas('customers', ['user_id' => $user->id]);
        $this->assertDatabaseHas('carts', ['customer_id' => $user->customer->id]);
    }

    public function test_inactive_user_cannot_login(): void
    {
        User::factory()->inactive()->create([
            'email' => 'inactive@example.com',
            'password' => 'StrongPass123',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'inactive@example.com',
            'password' => 'StrongPass123',
        ])->assertForbidden()->assertJsonPath('success', false);
    }

    public function test_login_rejects_invalid_credentials_without_revealing_account_state(): void
    {
        $this->postJson('/api/auth/login', [
            'email' => 'missing@example.com',
            'password' => 'WrongPass123',
        ])->assertUnauthorized()->assertJsonPath('message', 'The provided credentials are incorrect.');
    }
}
