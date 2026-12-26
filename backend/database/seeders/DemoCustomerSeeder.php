<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoCustomerSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $user = User::query()->updateOrCreate(
                ['email' => 'customer@vantorevirelli.test'],
                [
                    'name' => 'Demo Customer',
                    'password' => 'Customer@VV2026!',
                    'role' => UserRole::CUSTOMER,
                    'status' => UserStatus::ACTIVE,
                ]
            );
            $customer = $user->customer()->updateOrCreate([], [
                'phone' => '+92 300 1234567',
                'address_line_1' => 'Clifton',
                'city' => 'Karachi',
                'country' => 'Pakistan',
            ]);
            $customer->cart()->firstOrCreate();
        });
    }
}
