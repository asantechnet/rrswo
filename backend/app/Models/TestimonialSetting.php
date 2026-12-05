<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TestimonialSetting extends Model
{
    protected $fillable = ['site_key', 'translations'];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }
}
