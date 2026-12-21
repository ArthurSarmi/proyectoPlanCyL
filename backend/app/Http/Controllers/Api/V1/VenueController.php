<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\VenueResource;
use App\Models\Venue;

class VenueController extends Controller
{
    public function show(Venue $venue): VenueResource
    {
        $venue->loadAvg('reviews', 'rating')
            ->loadCount('reviews')
            ->load([
                'reviews' => fn ($q) => $q->with('user')->latest(),
                'events' => fn ($q) => $q->with('categories')
                    ->where('starts_at', '>=', now()->startOfDay())
                    ->orderBy('starts_at')
                    ->limit(12),
            ]);

        return new VenueResource($venue);
    }
}
