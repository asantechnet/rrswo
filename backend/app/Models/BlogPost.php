<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BlogPost extends Model
{
    protected $guarded = [];

    public function scopePubliclyEligible(Builder $query, string $locale): void
    {
        $query->where('status', 'published')->whereDate('published_at', '<=', now('Asia/Kabul')->toDateString())
            ->whereHas('translations', fn ($q) => $q->where('locale', $locale)->whereNotNull('title')->where('title', '!=', '')->whereNotNull('body')->whereNotNull('reading_minutes'));
    }

    public function translations(): HasMany
    {
        return $this->hasMany(BlogPostTranslation::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class, 'blog_category_id');
    }

    public function featuredMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'featured_media_id');
    }
}
