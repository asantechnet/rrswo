<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table): void {
            $table->id();
            $table->string('icon', 50);
            $table->timestamps();
        });
        Schema::create('service_translations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 2);
            $table->string('title');
            $table->text('description');
            $table->text('focus');
            $table->unique(['service_id', 'locale']);
        });
        Schema::create('service_initializations', function (Blueprint $table): void {
            $table->string('name')->primary();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_initializations');
        Schema::dropIfExists('service_translations');
        Schema::dropIfExists('services');
    }
};
