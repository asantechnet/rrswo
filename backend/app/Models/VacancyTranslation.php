<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VacancyTranslation extends Model
{
    public $timestamps = false;

    protected $guarded = [];

    protected $casts = ['description' => 'array'];
}
