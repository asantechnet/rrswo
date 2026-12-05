<?php

namespace App\Http\Resources;

use App\Blog\BlogText;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BlogPostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id, 'slug' => $this->slug, 'status' => $this->status,
            'published_at' => $this->published_at, 'blog_category_id' => $this->blog_category_id,
            'featured_media_id' => $this->featured_media_id,
            'author' => $request->user()?->name,
            'featured_media' => $this->featuredMedia ? (new MediaItemResource($this->featuredMedia))->toArray($request) : null,
            'category' => $this->category ? ['id' => $this->category->id, 'slug' => $this->category->slug, 'names' => $this->category->translations->pluck('name', 'locale')] : null,
            'translations' => $this->translations->filter(fn ($translation) => filled($translation->title) || filled($translation->body) || filled($translation->reading_minutes))->keyBy('locale')->map(fn ($translation) => [
                'title' => $translation->title,
                'body' => $translation->body,
                'excerpt' => BlogText::excerpt($translation->body),
                'image_alt' => $translation->title ?: '',
                'reading_minutes' => $translation->reading_minutes,
            ]),
            'created_at' => $this->created_at, 'updated_at' => $this->updated_at,
        ];
    }
}
