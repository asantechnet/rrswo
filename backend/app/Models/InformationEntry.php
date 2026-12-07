<?php

namespace App\Models;

use Database\Factories\InformationEntryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InformationEntry extends Model
{
    /** @use HasFactory<InformationEntryFactory> */
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class);
    }
}
