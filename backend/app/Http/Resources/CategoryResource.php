<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'color_hex' => $this->color_hex,
            'icon' => $this->icon,
            'is_primary' => $this->whenPivotLoaded('category_event', fn () => (bool) $this->pivot->is_primary),
        ];
    }
}
