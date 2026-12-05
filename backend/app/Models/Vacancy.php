<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vacancy extends Model
{
    protected $guarded = [];

    public function translations(): HasMany
    {
        return $this->hasMany(VacancyTranslation::class);
    }
}
