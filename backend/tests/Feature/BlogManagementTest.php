<?php

namespace Tests\Feature;

use App\Blog\BlogText;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BlogManagementTest extends TestCase
{
    use RefreshDatabase;

    private function document(string $text = 'Article'): array
    {
        return ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function payload(array $overrides = []): array
    {
        return array_replace_recursive(['status' => 'draft', 'published_at' => '2026-12-05', 'blog_category_id' => null, 'featured_media_id' => null, 'translations' => ['en' => ['title' => 'What is human rights']]], $overrides);
    }

    private function media(): MediaItem
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/test.jpg', 'image');

        return MediaItem::create(['path' => 'media/test.jpg', 'original_name' => 'test.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 5]);
    }

    public function test_routes_require_authentication(): void
    {
        $this->getJson('/api/blog-posts')->assertUnauthorized();
        $this->postJson('/api/blog-posts', $this->payload())->assertUnauthorized();
        $this->getJson('/api/blog-categories')->assertUnauthorized();
        $this->deleteJson('/api/blog-categories/1')->assertUnauthorized();
    }

    public function test_generated_slugs_are_unique_and_stable(): void
    {
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/blog-posts', $this->payload())->assertCreated()->assertJsonPath('data.slug', 'what-is-human-rights')->json('data.id');
        $this->postJson('/api/blog-posts', $this->payload())->assertCreated()->assertJsonPath('data.slug', 'what-is-human-rights-1');
        $this->putJson('/api/blog-posts/'.$first, $this->payload(['translations' => ['en' => ['title' => 'New title']]]))->assertOk()->assertJsonPath('data.slug', 'what-is-human-rights')->assertJsonPath('data.published_at', '2026-12-05');
        $this->postJson('/api/blog-posts', $this->payload(['translations' => ['en' => ['title' => '!!!']]]))->assertCreated()->assertJsonPath('data.slug', fn ($slug) => str_starts_with($slug, 'post-'));
        $this->postJson('/api/blog-posts', $this->payload(['translations' => ['en' => ['title' => '']]]))->assertUnprocessable()->assertJsonValidationErrors('translations.en.title');
        $this->putJson('/api/blog-posts/'.$first, $this->payload(['translations' => ['en' => ['title' => '   ']]]))->assertUnprocessable()->assertJsonValidationErrors('translations.en.title');
    }

    public function test_duplicate_categories_are_suffixed_with_stable_slugs(): void
    {
        $this->actingAs(User::factory()->create());
        $data = ['names' => ['en' => 'Education', 'fa' => 'آموزش']];
        $first = $this->postJson('/api/blog-categories', $data)->assertOk()->assertJsonPath('slug', 'education')->json('id');
        $second = $this->postJson('/api/blog-categories', $data)->assertOk()->assertJsonPath('slug', 'education-1')->assertJsonPath('names.en', 'Education 1')->assertJsonPath('names.fa', 'آموزش 1')->assertJsonMissingPath('names.ps')->json('id');
        $this->postJson('/api/blog-categories', $data)->assertOk()->assertJsonPath('slug', 'education-2')->assertJsonPath('names.en', 'Education 2');
        $this->putJson('/api/blog-categories/'.$first, ['names' => ['en' => 'Learning']])->assertOk()->assertJsonPath('slug', 'education');
        $this->assertDatabaseHas('blog_categories', ['id' => $second, 'slug' => 'education-1']);
    }

    public function test_publish_validation_media_author_and_plain_excerpt(): void
    {
        $user = User::factory()->create(['name' => 'Original name']);
        $this->actingAs($user);
        $category = BlogCategory::create(['slug' => 'education']);
        $category->translations()->create(['locale' => 'en', 'name' => 'Education']);
        $media = $this->media();
        $this->postJson('/api/blog-posts', $this->payload(['status' => 'published']))->assertUnprocessable();
        $payload = $this->payload(['status' => 'published', 'blog_category_id' => $category->id, 'featured_media_id' => $media->id, 'translations' => ['en' => ['body' => $this->document('Text <script>alert(1)</script>'), 'reading_minutes' => 3]]]);
        $id = $this->postJson('/api/blog-posts', $payload)->assertCreated()->assertJsonPath('data.author', 'Original name')->assertJsonPath('data.translations.en.image_alt', 'What is human rights')->assertJsonPath('data.translations.en.excerpt', 'Text <script>alert(1)</script>')->assertJsonMissingPath('data.translations.fa')->json('data.id');
        $user->update(['name' => 'Updated name']);
        $this->getJson('/api/blog-posts/'.$id)->assertOk()->assertJsonPath('data.author', 'Updated name');
        $this->deleteJson('/api/media/'.$media->id)->assertStatus(409);
        $this->deleteJson('/api/blog-categories/'.$category->id)->assertNoContent();
        $this->assertDatabaseHas('blog_posts', ['id' => $id, 'blog_category_id' => null]);
        $this->getJson('/api/public/blog-posts/what-is-human-rights?locale=en')->assertOk()->assertJsonPath('data.category', null);
        $this->assertDatabaseHas('media_items', ['id' => $media->id]);
        $category = BlogCategory::create(['slug' => 'replacement']);
        $category->translations()->create(['locale' => 'en', 'name' => 'Replacement']);
        $payload['blog_category_id'] = $category->id;
        $partial = $payload;
        $partial['translations']['fa'] = ['title' => 'عنوان'];
        $this->putJson('/api/blog-posts/'.$id, $partial)->assertUnprocessable()->assertJsonValidationErrors('translations.fa.body');
        $withImage = $payload;
        $withImage['translations']['en']['body']['content'][] = ['type' => 'image', 'attrs' => ['src' => '/storage/media/test.jpg', 'alt' => 'Test image', 'title' => null, 'width' => 640, 'height' => null]];
        $this->putJson('/api/blog-posts/'.$id, $withImage)->assertOk()->assertJsonPath('data.translations.en.body.content.1.attrs.width', 640);
        $invalid = $payload;
        $invalid['translations']['en']['body'] = ['type' => 'doc', 'content' => [['type' => 'image', 'attrs' => ['src' => 'javascript:alert(1)']]]];
        $this->putJson('/api/blog-posts/'.$id, $invalid)->assertUnprocessable()->assertJsonValidationErrors('translations.en.body');
        $invalid['translations']['en']['body'] = ['type' => 'doc', 'content' => [['type' => 'text', 'text' => 'x', 'marks' => 'invalid']]];
        $this->putJson('/api/blog-posts/'.$id, $invalid)->assertUnprocessable()->assertJsonValidationErrors('translations.en.body');
        $this->putJson('/api/blog-posts/'.$id, $this->payload(['featured_media_id' => 999999]))->assertUnprocessable()->assertJsonValidationErrors('featured_media_id');
        $this->putJson('/api/blog-posts/'.$id, $this->payload())->assertOk();
        $this->assertDatabaseHas('media_items', ['id' => $media->id]);
    }

    public function test_listing_filters_pagination_and_deletion(): void
    {
        $this->actingAs(User::factory()->create());
        $id = $this->postJson('/api/blog-posts', $this->payload())->assertCreated()->json('data.id');
        $this->postJson('/api/blog-posts', $this->payload(['translations' => ['en' => ['title' => 'Second']]]))->assertCreated();
        $this->getJson('/api/blog-posts?search=Second&status=draft&sort=title&per_page=1')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/blog-posts?per_page=1&page=2&sort=title&direction=asc')->assertOk()->assertJsonPath('meta.last_page', 2)->assertJsonPath('data.0.slug', 'what-is-human-rights');
        $this->getJson('/api/blog-posts?status=published')->assertJsonCount(0, 'data');
        $this->deleteJson('/api/blog-posts/'.$id)->assertNoContent();
        $this->assertDatabaseMissing('blog_posts', ['id' => $id]);
    }

    public function test_legacy_migration_merges_unique_text_and_retains_original_columns(): void
    {
        $post = BlogPost::create(['slug' => 'original-slug', 'status' => 'draft', 'published_at' => '2020-01-01']);
        $post->translations()->create(['locale' => 'en', 'title' => 'Old', 'body' => $this->document('Already included quote'), 'introduction' => 'Important introduction', 'pull_quote' => 'Already included quote', 'excerpt' => 'Original excerpt', 'author' => 'Original author', 'image_alt' => 'Original alt']);
        $post->translations()->create(['locale' => 'fa', 'title' => 'عنوان', 'body' => $this->document('Body'), 'introduction' => 'Intro', 'pull_quote' => 'A distinct quote']);
        $migration = require database_path('migrations/2026_12_05_110000_simplify_blog_content.php');
        $migration->down();
        $migration->up();
        $row = DB::table('blog_post_translations')->where('blog_post_id', $post->id)->first();
        $this->assertSame('Important introduction', $row->introduction);
        $this->assertSame('Already included quote', $row->pull_quote);
        $this->assertSame('Original excerpt', $row->excerpt);
        $this->assertSame('Original author', $row->author);
        $this->assertSame('Original alt', $row->image_alt);
        $text = BlogText::plainText(json_decode($row->body, true));
        $this->assertSame('Important introduction Already included quote', $text);
        $other = DB::table('blog_post_translations')->where('blog_post_id', $post->id)->where('locale', 'fa')->first();
        $this->assertSame('Intro Body A distinct quote', BlogText::plainText(json_decode($other->body, true)));
        $this->assertDatabaseHas('blog_posts', ['id' => $post->id, 'slug' => 'original-slug', 'published_at' => '2020-01-01']);
        $this->actingAs(User::factory()->create());
        $this->putJson('/api/blog-posts/'.$post->id, $this->payload(['translations' => ['en' => ['title' => 'Changed', 'body' => json_decode($row->body, true)]]]))->assertOk();
        $this->assertDatabaseHas('blog_post_translations', ['id' => $row->id, 'introduction' => 'Important introduction', 'pull_quote' => 'Already included quote', 'excerpt' => 'Original excerpt']);
    }

    public function test_excerpt_joins_text_nodes_without_html_and_limits_length(): void
    {
        $body = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'First'], ['type' => 'text', 'text' => ' link', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.com']]]]]], ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => str_repeat('a', 220)]]]]];
        $excerpt = BlogText::excerpt($body);
        $this->assertStringStartsWith('First link ', $excerpt);
        $this->assertStringNotContainsString('https://', $excerpt);
        $this->assertLessThanOrEqual(183, mb_strlen($excerpt));
    }
}
