<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutSetting extends Model
{
    protected $fillable = ['site_key', 'translations', 'home_media_id', 'overview_media_id', 'approach_media_id'];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }
}
