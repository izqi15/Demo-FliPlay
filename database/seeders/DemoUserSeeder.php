<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        // Akun demo role "user" (role default di database = user)
        User::firstOrCreate(
            ['email' => 'user@flipplay.test'],
            ['name' => 'User FlipPlay', 'password' => 'user12345']
        );
    }
}
