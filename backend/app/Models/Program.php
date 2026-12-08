<?php

namespace App\Models;

use Database\Factories\ProgramFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Program extends Model
{
    /** @use HasFactory<ProgramFactory> */
    use HasFactory;

    protected $fillable = ['slug', 'status', 'published_at', 'program_category_id', 'featured_media_id'];

    public function scopePubliclyEligible(Builder $query, string $locale): void
    {
        $query->where('status', 'published')
            ->whereDate('published_at', '<=', now('Asia/Kabul')->toDateString())
            ->whereNotNull('featured_media_id')
            ->whereHas('category.translations', function (Builder $category) use ($locale): void {
                $category->where('locale', $locale)->whereNotNull('name')->where('name', '!=', '');
            })
            ->whereHas('translations', function (Builder $translation) use ($locale): void {
                $translation->where('locale', $locale);
                foreach (['title', 'description', 'location'] as $field) {
                    $translation->whereNotNull($field)->where($field, '!=', '');
                }
            });
    }

    public function translations(): HasMany
    {
        return $this->hasMany(ProgramTranslation::class);
    }

    public function featuredMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'featured_media_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProgramCategory::class, 'program_category_id');
    }
}
