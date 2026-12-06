<?php

namespace Tests\Feature;

use App\Models\Service;
use Database\Seeders\ServiceSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ServiceLegacyMigrationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_legacy_required_sort_order_is_preserved_and_no_longer_blocks_initialization(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->unsignedInteger('sort_order');
            $table->index(['sort_order', 'id']);
        });
        $id = DB::table('services')->insertGetId(['icon' => 'heart', 'sort_order' => 42, 'created_at' => now(), 'updated_at' => now()]);
        Service::findOrFail($id)->translations()->create(['locale' => 'en', 'title' => 'Existing service', 'description' => 'Existing description', 'focus' => 'Existing focus']);

        $migration = require database_path('migrations/2026_12_06_061311_allow_legacy_service_sort_order_to_be_null.php');
        $migration->up();
        $this->seed(ServiceSeeder::class);
        $this->seed(ServiceSeeder::class);

        $this->assertDatabaseCount('services', 7);
        $this->assertDatabaseHas('services', ['id' => $id, 'sort_order' => 42]);
        $this->assertDatabaseHas('service_translations', ['service_id' => $id, 'title' => 'Existing service']);
        $this->assertDatabaseHas('services', ['icon' => 'education', 'sort_order' => null]);
    }
}
