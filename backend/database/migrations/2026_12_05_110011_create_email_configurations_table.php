<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('email_configurations', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('current')->nullable();
            $table->json('previous')->nullable();
        });
        DB::table('email_configurations')->insert(['id' => 1]);
    }

    public function down(): void
    {
        Schema::dropIfExists('email_configurations');
    }
};
