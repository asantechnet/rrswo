<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_translations', function (Blueprint $table): void {
            $table->dropColumn('focus');
        });
    }

    public function down(): void
    {
        Schema::table('service_translations', function (Blueprint $table): void {
            $table->text('focus')->nullable();
        });
    }
};
