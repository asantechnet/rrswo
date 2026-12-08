<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Production seeding must not create an administrator implicitly.
        $this->call(ClientReadyBlogSeeder::class);
        $this->call(RrswoProgramSeeder::class);
        $this->call(RrswoPortfolioSeeder::class);
    }
}
