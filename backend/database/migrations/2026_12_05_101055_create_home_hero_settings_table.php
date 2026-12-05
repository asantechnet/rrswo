<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('home_hero_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('site_key')->unique();
            $table->json('translations');
            $table->foreignId('media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->boolean('use_initial_image')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_hero_settings');
    }
};
