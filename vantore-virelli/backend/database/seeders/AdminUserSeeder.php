<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@vantorevirelli.test'],
            [
                'name' => 'Vantore Virelli Admin',
                'password' => 'Admin@VV2026!',
                'role' => UserRole::ADMIN,
                'status' => UserStatus::ACTIVE,
            ]
        );
    }
}
