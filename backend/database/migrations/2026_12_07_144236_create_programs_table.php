<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('program_slug_locks', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
        });
        DB::table('program_slug_locks')->insert(['id' => 1]);

        Schema::create('program_category_slug_locks', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
        });
        DB::table('program_category_slug_locks')->insert(['id' => 1]);

        Schema::create('program_categories', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->timestamps();
        });

        Schema::create('program_category_translations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('program_category_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 2);
            $table->string('name');
            $table->unique(['program_category_id', 'locale']);
        });

        Schema::create('programs', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('status', 20)->default('draft')->index();
            $table->date('published_at')->nullable()->index();
            $table->foreignId('program_category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('featured_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('program_translations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('program_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 2);
            $table->string('title')->nullable();
            $table->json('description')->nullable();
            $table->string('location')->nullable();
            $table->unique(['program_id', 'locale']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('program_translations');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('program_category_translations');
        Schema::dropIfExists('program_categories');
        Schema::dropIfExists('program_category_slug_locks');
        Schema::dropIfExists('program_slug_locks');
    }
};
