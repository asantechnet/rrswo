<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            if (DB::table('service_initializations')->insertOrIgnore(['name' => 'original-services-v1']) === 0) {
                return;
            }
            $services = json_decode(file_get_contents(database_path('seeders/services.json')), true, 512, JSON_THROW_ON_ERROR);
            foreach ($services as $item) {
                $service = Service::create(['icon' => $item['icon']]);
                foreach ($item['translations'] as $locale => $translation) {
                    $service->translations()->create(['locale' => $locale, ...$translation]);
                }
            }
        });
    }
}
