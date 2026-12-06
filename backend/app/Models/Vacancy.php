<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vacancy extends Model
{
    protected $guarded = [];

    public function scopePubliclyEligible(Builder $query, string $locale): void
    {
        $query->where('status', 'published')->whereDate('closing_date', '>=', now('Asia/Kabul')->toDateString())
            ->whereHas('translations', function ($q) use ($locale) {
                $q->where('locale', $locale);
                foreach (['title', 'summary', 'department', 'employment_type', 'location'] as $field) {
                    $q->whereNotNull($field)->where($field, '!=', '');
                }
                $q->whereNotNull('description');
            });
    }

    public function translations(): HasMany
    {
        return $this->hasMany(VacancyTranslation::class);
    }
}
