<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        if (! User::where('email', 'creator@flipplay.test')->exists()) {
            // forceCreate: role sengaja tidak fillable
            User::forceCreate([
                'name' => 'Creator FlipPlay',
                'email' => 'creator@flipplay.test',
                'password' => 'creator12345',
                'role' => 'creator',
            ]);
        }
    }
}