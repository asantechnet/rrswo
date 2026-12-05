<?php

use App\Blog\BlogText;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blog_slug_locks', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
        });
        DB::table('blog_slug_locks')->insert(['id' => 1]);

        DB::table('blog_post_translations')->orderBy('id')->chunkById(100, function ($translations): void {
            foreach ($translations as $translation) {
                if (! filled($translation->introduction) && ! filled($translation->pull_quote)) {
                    continue;
                }
                $body = $translation->body ? json_decode($translation->body, true) : null;
                // Leave malformed stored documents and their legacy fields intact for review.
                if ($translation->body && (! is_array($body) || ($body['type'] ?? null) !== 'doc' || (isset($body['content']) && (! is_array($body['content']) || ! array_is_list($body['content']))))) {
                    continue;
                }
                $merged = BlogText::mergeLegacy($body, $translation->introduction, $translation->pull_quote);
                DB::table('blog_post_translations')->where('id', $translation->id)->update(['body' => json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)]);
            }
        });
    }

    public function down(): void
    {
        // The merged body is retained: the original legacy columns are also preserved.
        Schema::dropIfExists('blog_slug_locks');
    }
};
