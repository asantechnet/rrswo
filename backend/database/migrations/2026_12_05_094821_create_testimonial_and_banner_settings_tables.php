<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('testimonial_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('site_key')->unique();
            $table->json('translations');
            $table->timestamps();
        });
        Schema::create('banner_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('site_key')->unique();
            $table->json('translations');
            $table->foreignId('media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('banner_settings');
        Schema::dropIfExists('testimonial_settings');
    }
};
