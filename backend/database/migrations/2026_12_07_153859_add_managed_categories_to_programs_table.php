<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('program_category_slug_locks')) {
            Schema::create('program_category_slug_locks', function (Blueprint $table): void {
                $table->unsignedTinyInteger('id')->primary();
            });
            DB::table('program_category_slug_locks')->insert(['id' => 1]);
        }

        if (! Schema::hasTable('program_categories')) {
            Schema::create('program_categories', function (Blueprint $table): void {
                $table->id();
                $table->string('slug')->unique();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('program_category_translations')) {
            Schema::create('program_category_translations', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('program_category_id')->constrained()->cascadeOnDelete();
                $table->string('locale', 2);
                $table->string('name');
                $table->unique(['program_category_id', 'locale']);
            });
        }

        if (! Schema::hasColumn('programs', 'program_category_id')) {
            Schema::table('programs', function (Blueprint $table): void {
                $table->foreignId('program_category_id')->nullable()->after('published_at')->constrained()->nullOnDelete();
            });
        }

        if (Schema::hasColumn('program_translations', 'category')) {
            Schema::table('program_translations', function (Blueprint $table): void {
                $table->dropColumn('category');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('program_translations', 'category')) {
            Schema::table('program_translations', function (Blueprint $table): void {
                $table->string('category')->nullable()->after('locale');
            });
        }

        if (Schema::hasColumn('programs', 'program_category_id')) {
            Schema::table('programs', function (Blueprint $table): void {
                $table->dropConstrainedForeignId('program_category_id');
            });
        }

        Schema::dropIfExists('program_category_translations');
        Schema::dropIfExists('program_categories');
        Schema::dropIfExists('program_category_slug_locks');
    }
};
