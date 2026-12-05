<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('media_items', 'alt_text')) {
            Schema::table('media_items', function (Blueprint $table): void {
                $table->dropColumn('alt_text');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('media_items', 'alt_text')) {
            Schema::table('media_items', function (Blueprint $table): void {
                $table->string('alt_text', 255)->nullable();
            });
        }
    }
};
