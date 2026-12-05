<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BannerSetting extends Model
{
    protected $fillable = ['site_key', 'translations', 'media_id'];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }
}
