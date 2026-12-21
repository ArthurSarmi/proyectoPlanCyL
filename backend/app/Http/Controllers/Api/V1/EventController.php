<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use App\Services\IcsGeneratorService;
use App\Services\Weather\OpenMeteoService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class EventController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(100, max(1, (int) $request->integer('per_page', 15)));

        $query = Event::query()->with(['venue', 'categories']);

        // Búsqueda textual en título, descripción o espacio cultural
        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $like = "%{$search}%";
                $q->where('title', 'like', $like)
                    ->orWhere('description', 'like', $like)
                    ->orWhereHas('venue', function ($venueQ) use ($like): void {
                        $venueQ->where('name', 'like', $like)
                            ->orWhere('city', 'like', $like);
                    });
            });
        }

        // Filtro por provincia
        if ($province = trim((string) $request->query('province', ''))) {
            $query->whereHas('venue', fn ($venueQ) => $venueQ->where('province', $province));
        }

        // Filtro por categoría (slug o id)
        if ($category = trim((string) $request->query('category', ''))) {
            $query->whereHas('categories', function ($catQ) use ($category): void {
                if (ctype_digit($category)) {
                    $catQ->where('categories.id', (int) $category);
                } else {
                    $catQ->where('categories.slug', $category);
                }
            });
        }

        // Filtro de gratuidad
        if ($request->boolean('free')) {
            $query->where('is_free', true);
        }

        // Filtro temporal
        $dateFilter = (string) $request->query('date', 'upcoming');
        $now = now();

        if ($dateFilter === 'today') {
            $query->whereBetween('starts_at', [$now->copy()->startOfDay(), $now->copy()->endOfDay()]);
        } elseif ($dateFilter === 'weekend') {
            // Viernes a domingo de la semana actual (o fin de semana en curso)
            $friday = $now->isWeekend()
                ? $now->copy()->previous('Friday')->startOfDay()
                : $now->copy()->nextOrSame('Friday')->startOfDay();
            $sunday = $friday->copy()->addDays(2)->endOfDay();

            $query->whereBetween('starts_at', [$friday, $sunday]);
        } elseif ($dateFilter === 'week') {
            $query->whereBetween('starts_at', [$now->copy()->startOfDay(), $now->copy()->addDays(7)->endOfDay()]);
        } elseif ($dateFilter !== 'all' && ! $request->boolean('include_past')) {
            $query->where(function ($q) use ($now): void {
                $q->where('starts_at', '>=', $now->copy()->startOfDay())
                    ->orWhere(function ($ongoing) use ($now): void {
                        $ongoing->whereNotNull('ends_at')
                            ->where('ends_at', '>=', $now->copy()->startOfDay());
                    });
            });
        }

        $savedEventIds = $this->resolveSavedEventIds($request);

        // Filtro geográfico ("Cerca de mí") con bounding box SQL + Haversine exacto
        $lat = $request->query('lat');
        $lng = $request->query('lng');

        if (is_numeric($lat) && is_numeric($lng)) {
            $userLat = (float) $lat;
            $userLng = (float) $lng;
            $radiusKm = max(1.0, min(300.0, (float) $request->query('radius', 25)));

            $latDelta = $radiusKm / 111.0;
            $lngDelta = $radiusKm / max(1.0, 111.0 * cos(deg2rad($userLat)));

            $candidates = $query
                ->whereHas('venue', function ($venueQ) use ($userLat, $userLng, $latDelta, $lngDelta): void {
                    $venueQ->whereNotNull('latitude')
                        ->whereNotNull('longitude')
                        ->whereBetween('latitude', [$userLat - $latDelta, $userLat + $latDelta])
                        ->whereBetween('longitude', [$userLng - $lngDelta, $userLng + $lngDelta]);
                })
                ->get()
                ->map(function (Event $event) use ($userLat, $userLng, $savedEventIds): Event {
                    $event->setAttribute(
                        'distance_km',
                        $this->haversineKm($userLat, $userLng, (float) $event->venue->latitude, (float) $event->venue->longitude)
                    );
                    if ($savedEventIds !== null) {
                        $event->setAttribute('is_saved', in_array($event->id, $savedEventIds, true));
                    }

                    return $event;
                })
                ->filter(fn (Event $event): bool => $event->distance_km <= $radiusKm)
                ->sortBy('distance_km')
                ->values();

            $page = max(1, (int) $request->integer('page', 1));
            $paginator = new LengthAwarePaginator(
                $candidates->forPage($page, $perPage)->values(),
                $candidates->count(),
                $perPage,
                $page,
                ['path' => $request->url(), 'query' => $request->query()]
            );

            return EventResource::collection($paginator);
        }

        $paginator = $query
            ->orderBy('starts_at')
            ->paginate($perPage)
            ->withQueryString();

        if ($savedEventIds !== null) {
            $paginator->getCollection()->each(function (Event $event) use ($savedEventIds): void {
                $event->setAttribute('is_saved', in_array($event->id, $savedEventIds, true));
            });
        }

        return EventResource::collection($paginator);
    }

    public function show(Request $request, Event $event, OpenMeteoService $weatherService): EventResource
    {
        $event->load([
            'venue' => fn ($q) => $q->withAvg('reviews', 'rating')->withCount('reviews'),
            'categories',
        ]);

        $weather = null;
        if ($event->venue && $event->starts_at) {
            $weather = $weatherService->getForecastForEvent(
                $event->venue->latitude,
                $event->venue->longitude,
                $event->starts_at
            );
        }
        $event->setAttribute('weather', $weather);

        $savedEventIds = $this->resolveSavedEventIds($request);
        if ($savedEventIds !== null) {
            $event->setAttribute('is_saved', in_array($event->id, $savedEventIds, true));
        }

        return new EventResource($event);
    }

    public function ics(Event $event, IcsGeneratorService $icsGenerator): Response
    {
        $icsContent = $icsGenerator->generateForEvent($event);
        $slug = Str::slug($event->title) ?: "evento-{$event->id}";
        $filename = "plancyl-{$slug}.ics";

        return response($icsContent, Response::HTTP_OK, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    /**
     * @return ?array<int, int>
     */
    private function resolveSavedEventIds(Request $request): ?array
    {
        $user = $request->user('sanctum');
        if (! $user) {
            return null;
        }

        return $user->savedEvents()->pluck('events.id')->all();
    }

    private function haversineKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $earthRadius = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);

        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        return $earthRadius * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}
