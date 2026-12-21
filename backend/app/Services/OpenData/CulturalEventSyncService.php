<?php

namespace App\Services\OpenData;

use App\Models\Category;
use App\Models\Event;
use App\Models\SyncLog;
use App\Models\Venue;
use Illuminate\Support\Facades\DB;
use Throwable;

class CulturalEventSyncService
{
    public function __construct(
        private readonly CulturalDataAdapterInterface $adapter
    ) {}

    public function sync(int $maxRecords = 500): SyncLog
    {
        $fetched = 0;
        $created = 0;
        $updated = 0;

        try {
            $items = $this->adapter->fetchEvents($maxRecords);
            $fetched = count($items);

            $categoriesBySlug = Category::query()->pluck('id', 'slug')->all();
            $fallbackCategoryId = $categoriesBySlug['otros'] ?? null;

            DB::transaction(function () use ($items, $categoriesBySlug, $fallbackCategoryId, &$created, &$updated): void {
                $now = now();

                foreach ($items as $item) {
                    $venueId = null;

                    if (! empty($item['venue'])) {
                        $venueData = $item['venue'];
                        $venue = Venue::updateOrCreate(
                            [
                                'name' => $venueData['name'],
                                'city' => $venueData['city'],
                                'province' => $venueData['province'],
                            ],
                            [
                                'address' => $venueData['address'],
                                'latitude' => $venueData['latitude'],
                                'longitude' => $venueData['longitude'],
                            ]
                        );
                        $venueId = $venue->id;
                    }

                    $existing = Event::query()->where('external_id', $item['external_id'])->first();

                    $attributes = [
                        'venue_id' => $venueId,
                        'is_custom' => false,
                        'title' => $item['title'],
                        'description' => $item['description'],
                        'image_url' => $item['image_url'],
                        'source_url' => $item['source_url'],
                        'starts_at' => $item['starts_at'],
                        'ends_at' => $item['ends_at'],
                        'price_info' => $item['price_info'],
                        'is_free' => $item['is_free'],
                        'synced_at' => $now,
                    ];

                    if ($existing) {
                        $existing->update($attributes);
                        $event = $existing;
                        $updated++;
                    } else {
                        $event = Event::create([
                            'external_id' => $item['external_id'],
                            ...$attributes,
                        ]);
                        $created++;
                    }

                    $pivotData = [];
                    foreach ($item['category_slugs'] as $index => $slug) {
                        $categoryId = $categoriesBySlug[$slug] ?? $fallbackCategoryId;
                        if ($categoryId !== null && ! isset($pivotData[$categoryId])) {
                            $pivotData[$categoryId] = ['is_primary' => $index === 0];
                        }
                    }

                    if ($pivotData === [] && $fallbackCategoryId !== null) {
                        $pivotData[$fallbackCategoryId] = ['is_primary' => true];
                    }

                    if ($pivotData !== []) {
                        $event->categories()->sync($pivotData);
                    }
                }
            });

            return SyncLog::create([
                'source' => $this->adapter->sourceName(),
                'status' => 'success',
                'records_fetched' => $fetched,
                'records_created' => $created,
                'records_updated' => $updated,
                'error_message' => null,
                'synced_at' => now(),
            ]);
        } catch (Throwable $exception) {
            return SyncLog::create([
                'source' => $this->adapter->sourceName(),
                'status' => 'error',
                'records_fetched' => $fetched,
                'records_created' => $created,
                'records_updated' => $updated,
                'error_message' => $exception->getMessage(),
                'synced_at' => now(),
            ]);
        }
    }
}
