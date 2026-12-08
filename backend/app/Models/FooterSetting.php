<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FooterSetting extends Model
{
    protected $fillable = ['site_key', 'translations', 'phone', 'whatsapp_phone', 'email', 'instagram', 'facebook', 'twitter', 'youtube'];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }
}
