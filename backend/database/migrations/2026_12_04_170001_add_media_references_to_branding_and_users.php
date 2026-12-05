<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('branding_settings', function (Blueprint $table): void {
            $table->foreignId('dark_logo_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('white_logo_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('favicon_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('profile_photo_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('branding_settings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('dark_logo_media_id');
            $table->dropConstrainedForeignId('white_logo_media_id');
            $table->dropConstrainedForeignId('favicon_media_id');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('profile_photo_media_id');
        });
    }
};
