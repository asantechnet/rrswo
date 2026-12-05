<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vacancy_slug_locks', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
        });
        DB::table('vacancy_slug_locks')->insert(['id' => 1]);
        Schema::create('vacancies', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('status', 20)->default('draft')->index();
            $table->date('closing_date')->nullable()->index();
            $table->timestamps();
        });
        Schema::create('vacancy_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vacancy_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 2);
            $table->string('title')->nullable();
            $table->text('summary')->nullable();
            $table->json('description')->nullable();
            $table->string('department')->nullable();
            $table->string('employment_type')->nullable();
            $table->string('location')->nullable();
            $table->unique(['vacancy_id', 'locale']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vacancy_translations');
        Schema::dropIfExists('vacancies');
        Schema::dropIfExists('vacancy_slug_locks');
    }
};
