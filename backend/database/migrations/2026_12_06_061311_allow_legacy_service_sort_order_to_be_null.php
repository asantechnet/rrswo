<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasColumn('services', 'sort_order')) {
            Schema::withoutForeignKeyConstraints(function (): void {
                Schema::table('services', function (Blueprint $table): void {
                    $table->unsignedInteger('sort_order')->nullable()->change();
                });
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Existing records may have null values; restoring NOT NULL would
        // require inventing values or could cause the rollback to fail.
    }
};
