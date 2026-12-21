<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAdminEventRequest;
use App\Http\Requests\UpdateAdminEventRequest;
use App\Http\Resources\EventResource;
use App\Http\Resources\SyncLogResource;
use App\Models\Event;
use App\Models\Review;
use App\Models\SyncLog;
use App\Models\User;
use App\Models\Venue;
use App\Services\OpenData\CulturalEventSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class AdminController extends Controller
{
    public function stats(): JsonResponse
    {
        $lastSync = SyncLog::query()->latest('synced_at')->first();

        return response()->json([
            'total_events' => Event::count(),
            'active_events' => Event::where('starts_at', '>=', now()->startOfDay())->count(),
            'custom_events' => Event::where('is_custom', true)->count(),
            'total_venues' => Venue::count(),
            'total_users' => User::count(),
            'total_reviews' => Review::count(),
            'last_sync' => $lastSync ? new SyncLogResource($lastSync) : null,
        ]);
    }

    public function sync(Request $request, CulturalEventSyncService $syncService): JsonResponse
    {
        $limit = min(1000, max(1, (int) $request->integer('limit', 500)));
        $log = $syncService->sync($limit);

        $status = $log->status === 'success'
            ? Response::HTTP_OK
            : Response::HTTP_BAD_GATEWAY;

        return (new SyncLogResource($log))
            ->response()
            ->setStatusCode($status);
    }

    public function storeEvent(StoreAdminEventRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $venueId = $validated['venue_id'] ?? null;
        if ($venueId === null && ! empty($validated['venue'])) {
            $venueData = $validated['venue'];
            $venue = Venue::updateOrCreate(
                [
                    'name' => $venueData['name'],
                    'city' => $venueData['city'],
                    'province' => $venueData['province'],
                ],
                [
                    'address' => $venueData['address'] ?? null,
                    'latitude' => $venueData['latitude'] ?? null,
                    'longitude' => $venueData['longitude'] ?? null,
                ]
            );
            $venueId = $venue->id;
        }

        $event = Event::create([
            'venue_id' => $venueId,
            'external_id' => null,
            'is_custom' => true,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'image_url' => $validated['image_url'] ?? null,
            'source_url' => $validated['source_url'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'] ?? null,
            'price_info' => $validated['price_info'] ?? null,
            'is_free' => (bool) ($validated['is_free'] ?? false),
        ]);

        $this->syncEventCategories(
            $event,
            $validated['category_ids'] ?? [],
            $validated['primary_category_id'] ?? null
        );

        $event->load(['venue', 'categories']);

        return (new EventResource($event))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function updateEvent(UpdateAdminEventRequest $request, Event $event): EventResource
    {
        $validated = $request->validated();

        $event->update(collect($validated)->except(['category_ids', 'primary_category_id'])->all());

        if (array_key_exists('category_ids', $validated)) {
            $this->syncEventCategories(
                $event,
                $validated['category_ids'] ?? [],
                $validated['primary_category_id'] ?? null
            );
        }

        $event->load(['venue', 'categories']);

        return new EventResource($event);
    }

    public function destroyEvent(Event $event): JsonResponse
    {
        $event->delete();

        return response()->json([
            'message' => 'Evento eliminado correctamente.',
        ]);
    }

    public function destroyReview(Review $review): JsonResponse
    {
        $review->delete();

        return response()->json([
            'message' => 'Reseña moderada y eliminada correctamente.',
        ]);
    }

    public function syncLogs(Request $request): AnonymousResourceCollection
    {
        $perPage = min(50, max(1, (int) $request->integer('per_page', 15)));
        $logs = SyncLog::query()
            ->latest('synced_at')
            ->paginate($perPage);

        return SyncLogResource::collection($logs);
    }

    /**
     * @param  array<int, int>  $categoryIds
     */
    private function syncEventCategories(Event $event, array $categoryIds, ?int $primaryCategoryId): void
    {
        if ($categoryIds === []) {
            if ($primaryCategoryId !== null) {
                $event->categories()->sync([$primaryCategoryId => ['is_primary' => true]]);
            }

            return;
        }

        $resolvedPrimary = $primaryCategoryId ?? $categoryIds[0];
        if (! in_array($resolvedPrimary, $categoryIds, true)) {
            array_unshift($categoryIds, $resolvedPrimary);
        }

        $pivot = [];
        foreach ($categoryIds as $categoryId) {
            $pivot[$categoryId] = ['is_primary' => (int) $categoryId === (int) $resolvedPrimary];
        }

        $event->categories()->sync($pivot);
    }
}
