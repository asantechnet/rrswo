<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomeHeroSetting extends Model
{
    protected $fillable = ['site_key', 'translations', 'media_id', 'use_initial_image'];

    protected function casts(): array
    {
        return ['translations' => 'array', 'use_initial_image' => 'boolean'];
    }
}
