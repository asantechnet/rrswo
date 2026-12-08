<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_options', function (Blueprint $table): void {
            $table->id();
            $table->string('site_key')->default('site')->unique();
            $table->boolean('show_donate_button')->default(false);
            $table->foreignId('breadcrumb_background_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('contact_us_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->timestamps();
        });

        $legacyDonateValue = DB::table('branding_settings')
            ->where('site_key', 'site')
            ->value('show_donate_button');

        if ($legacyDonateValue !== null) {
            DB::table('website_options')->insert([
                'site_key' => 'site',
                'show_donate_button' => (bool) $legacyDonateValue,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        Schema::table('branding_settings', function (Blueprint $table): void {
            $table->dropColumn('show_donate_button');
        });
    }

    public function down(): void
    {
        Schema::table('branding_settings', function (Blueprint $table): void {
            $table->boolean('show_donate_button')->default(false);
        });

        $donateValue = DB::table('website_options')
            ->where('site_key', 'site')
            ->value('show_donate_button');

        if ($donateValue !== null) {
            DB::table('branding_settings')
                ->where('site_key', 'site')
                ->update(['show_donate_button' => (bool) $donateValue]);
        }

        Schema::dropIfExists('website_options');
    }
};
