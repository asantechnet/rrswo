<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('about_settings')->orderBy('id')->chunkById(100, function ($settings): void {
            foreach ($settings as $setting) {
                $translations = json_decode($setting->translations, true);
                if (! is_array($translations)) {
                    continue;
                }
                $changed = false;
                foreach ($translations as &$sections) {
                    if (! is_array($sections)) {
                        continue;
                    }
                    foreach (['home', 'overview', 'approach'] as $section) {
                        if (! isset($sections[$section]['paragraphs']) || ! is_array($sections[$section]['paragraphs'])) {
                            continue;
                        }
                        if (! array_key_exists('paragraph', $sections[$section])) {
                            $sections[$section]['paragraph'] = implode(' ', $sections[$section]['paragraphs']);
                        }
                        unset($sections[$section]['paragraphs']);
                        $changed = true;
                    }
                }
                unset($sections);
                if ($changed) {
                    DB::table('about_settings')->where('id', $setting->id)->update([
                        'translations' => json_encode($translations, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                    ]);
                }
            }
        });
    }

    public function down(): void
    {
        // A merged paragraph cannot be split back into its original parts safely.
    }
};
