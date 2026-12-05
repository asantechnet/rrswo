<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('about_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('site_key')->unique();
            $table->json('translations');
            $table->foreignId('home_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('overview_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('approach_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('about_settings');
    }
};
