<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Category extends Model
{
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'color_hex',
        'icon',
    ];

    public function events(): BelongsToMany
    {
        return $this->belongsToMany(Event::class, 'category_event')->withPivot('is_primary');
    }
}
