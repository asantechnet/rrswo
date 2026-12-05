<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicBlogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_search_and_category_filters_only_use_published_available_content(): void
    {
        $education = BlogCategory::create(['slug' => 'education']);
        $education->translations()->create(['locale' => 'en', 'name' => 'Education']);
        $education->translations()->create(['locale' => 'ps', 'name' => 'زده کړه']);
        $health = BlogCategory::create(['slug' => 'health']);
        $health->translations()->create(['locale' => 'en', 'name' => 'Health']);
        $private = BlogCategory::create(['slug' => 'private']);
        $private->translations()->create(['locale' => 'en', 'name' => 'Private']);
        $body = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Content']]]]];
        foreach ([['school', 'School report', $education->id, 'published'], ['clinic', 'Clinic report', $health->id, 'published'], ['secret', 'School secret', $private->id, 'draft']] as [$slug, $title, $category, $status]) {
            $post = BlogPost::create(['slug' => $slug, 'status' => $status, 'published_at' => '2020-01-01', 'blog_category_id' => $category]);
            $post->translations()->create(['locale' => 'en', 'title' => $title, 'body' => $body, 'reading_minutes' => 1]);
        }
        $this->getJson('/api/public/blog-posts?locale=en&include_filters=1&search=school')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'school')->assertJsonCount(2, 'filters.categories')->assertJsonMissing(['name' => 'Private']);
        $this->getJson('/api/public/blog-posts?locale=en&categories[]='.$health->id)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'clinic');
        $this->getJson('/api/public/blog-posts?locale=en&categories[]='.$health->id.'&categories[]='.$education->id.'&per_page=1')->assertOk()->assertJsonPath('total', 2)->assertJsonCount(1, 'data');
        $this->getJson('/api/public/blog-posts?locale=en&search=%25')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/blog-posts?locale=ps&include_filters=1')->assertOk()->assertJsonCount(0, 'data')->assertJsonCount(0, 'filters.categories');
    }

    public function test_scheduled_post_becomes_visible_at_kabul_midnight_without_changing_the_stored_date(): void
    {
        $post = BlogPost::create(['slug' => 'scheduled', 'status' => 'published', 'published_at' => '2026-01-02']);
        $post->translations()->create(['locale' => 'en', 'title' => 'Scheduled', 'body' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Article']]]]], 'reading_minutes' => 1]);

        $this->travelTo(CarbonImmutable::parse('2026-01-01 19:29:59', 'UTC'));
        $this->getJson('/api/public/blog-posts?locale=en')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/blog-posts/scheduled?locale=en')->assertNotFound();

        $this->travelTo(CarbonImmutable::parse('2026-01-01 19:30:00', 'UTC'));
        $this->getJson('/api/public/blog-posts?locale=en')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.published_at', '2026-01-02');
        $this->getJson('/api/public/blog-posts/scheduled?locale=en')->assertOk()->assertJsonPath('data.published_at', '2026-01-02');
        $this->assertDatabaseHas('blog_posts', ['id' => $post->id, 'published_at' => '2026-01-02']);
        $this->travelBack();
    }

    public function test_public_posts_are_published_available_in_the_requested_language_and_paginated(): void
    {
        User::factory()->create(['name' => 'Administrator']);
        $body = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Hello <script>']]]]];
        foreach (['first', 'second', 'draft', 'future'] as $slug) {
            $post = BlogPost::create(['slug' => $slug, 'status' => $slug === 'draft' ? 'draft' : 'published', 'published_at' => $slug === 'future' ? '2999-01-01' : '2020-01-01']);
            $post->translations()->create(['locale' => 'en', 'title' => $slug, 'body' => $body, 'reading_minutes' => 3]);
            if ($slug === 'first') {
                $post->translations()->create(['locale' => 'fa', 'title' => 'عنوان', 'body' => $body, 'reading_minutes' => 3]);
            }
        }
        $this->getJson('/api/public/blog-posts?locale=en&per_page=1')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('total', 2);
        $this->getJson('/api/public/blog-posts?locale=fa')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'first');
        $this->getJson('/api/public/blog-posts?locale=ps')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/blog-posts/first?locale=en')->assertOk()->assertJsonPath('data.author', 'Administrator')->assertJsonPath('data.excerpt', 'Hello <script>')->assertJsonMissingPath('data.status');
        $this->getJson('/api/public/blog-posts/first?locale=ps')->assertNotFound();
        $this->getJson('/api/public/blog-posts/draft?locale=en')->assertNotFound();
        $this->getJson('/api/public/blog-posts/future?locale=en')->assertNotFound();
        $this->getJson('/api/public/blog-posts?locale=invalid')->assertUnprocessable();
    }
}
