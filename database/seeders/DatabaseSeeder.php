<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 3 user dummy dari factory bawaan Laravel
        $users = User::factory(3)->create();

        // Data media FlipPlay
        $items = [
            ['title' => 'Inception', 'type' => 'movie', 'genre' => 'Sci-Fi', 'release_year' => 2010, 'description' => 'Pencuri yang masuk ke dalam mimpi.'],
            ['title' => 'Stranger Things', 'type' => 'series', 'genre' => 'Horror', 'release_year' => 2016, 'description' => 'Anak-anak melawan makhluk dari dunia lain.'],
            ['title' => 'Interstellar', 'type' => 'movie', 'genre' => 'Sci-Fi', 'release_year' => 2014, 'description' => 'Perjalanan lintas galaksi untuk menyelamatkan Bumi.'],
            ['title' => 'Breaking Bad', 'type' => 'series', 'genre' => 'Crime', 'release_year' => 2008, 'description' => 'Guru kimia yang terjun ke dunia narkoba.'],
        ];

        foreach ($items as $item) {
            Media::create($item);
        }

        // Koleksi awal: user pertama punya Inception (id 1) dan Stranger Things (id 2)
        $users[0]->media()->attach([1, 2]);

        // Akun demo: creator@flipplay.test (creator) dan user@flipplay.test (user)
        $this->call([
            CreatorSeeder::class,
            DemoUserSeeder::class,
        ]);
    }
}
