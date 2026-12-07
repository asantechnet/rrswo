<?php

namespace Database\Factories;

use App\Models\InformationEntry;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InformationEntry>
 */
class InformationEntryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'type' => 'policies',
            'status' => 'draft',
            'translations' => ['en' => ['title' => fake()->sentence(4), 'description' => fake()->sentence()]],
        ];
    }
}
