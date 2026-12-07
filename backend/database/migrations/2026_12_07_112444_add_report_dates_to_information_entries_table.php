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
        Schema::table('information_entries', function (Blueprint $table) {
            $table->renameColumn('year', 'legacy_report_year');
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('pdf_name')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('information_entries', function (Blueprint $table) {
            $table->dropColumn(['start_date', 'end_date', 'pdf_name']);
            $table->renameColumn('legacy_report_year', 'year');
        });
    }
};
