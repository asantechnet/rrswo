<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('program_translations')->whereNotNull('description')->orderBy('id')->eachById(function (object $translation): void {
            $document = json_decode((string) $translation->description, true);
            if (! is_array($document) || ($document['type'] ?? null) !== 'doc') {
                $text = trim((string) $translation->description);
                $document = [
                    'type' => 'doc',
                    'content' => $text === '' ? [['type' => 'paragraph']] : [[
                        'type' => 'paragraph',
                        'content' => [['type' => 'text', 'text' => $text]],
                    ]],
                ];
            }

            DB::table('program_translations')->where('id', $translation->id)
                ->update(['description' => json_encode($document, JSON_UNESCAPED_UNICODE)]);
        });

        if (DB::connection()->getDriverName() !== 'sqlite' && Schema::getColumnType('program_translations', 'description') !== 'json') {
            Schema::table('program_translations', function (Blueprint $table): void {
                $table->json('description')->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'sqlite' && Schema::getColumnType('program_translations', 'description') === 'json') {
            Schema::table('program_translations', function (Blueprint $table): void {
                $table->text('description')->nullable()->change();
            });
        }
    }
};
