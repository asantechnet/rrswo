<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory;

    protected $fillable = ['reference', 'start_date', 'end_date', 'project_status', 'publication_status'];

    public function translations(): HasMany
    {
        return $this->hasMany(ProjectTranslation::class);
    }
}
