<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return ['reference' => fake()->bothify('PR-####'), 'start_date' => '2026-01-01', 'end_date' => '2026-12-31', 'project_status' => 'ongoing', 'publication_status' => 'draft'];
    }
}
