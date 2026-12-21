<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Event;
use App\Models\Review;
use App\Models\SyncLog;
use App\Models\User;
use App\Models\Venue;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EventsAndPublicApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
    }

    public function test_categories_endpoint_returns_seeded_categories(): void
    {
        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonCount(9, 'data');
    }

    public function test_events_index_supports_filters_and_haversine_distance(): void
    {
        $burgosVenue = Venue::create([
            'name' => 'Plaza de San Fernando',
            'address' => 'Plaza de San Fernando, s/n',
            'city' => 'Burgos',
            'province' => 'Burgos',
            'latitude' => 42.3408,
            'longitude' => -3.7045,
        ]);

        $leonVenue = Venue::create([
            'name' => 'Auditorio Ciudad de León',
            'city' => 'León',
            'province' => 'León',
            'latitude' => 42.6056,
            'longitude' => -5.5769,
        ]);

        $music = Category::where('slug', 'musica')->firstOrFail();
        $theater = Category::where('slug', 'teatro')->firstOrFail();

        $freeConcert = Event::create([
            'venue_id' => $burgosVenue->id,
            'title' => 'Concierto Folk en la Plaza',
            'description' => 'Música tradicional al aire libre.',
            'starts_at' => now()->setTime(20, 30),
            'price_info' => 'Gratuito',
            'is_free' => true,
        ]);
        $freeConcert->categories()->attach($music->id, ['is_primary' => true]);

        $paidTheater = Event::create([
            'venue_id' => $leonVenue->id,
            'title' => 'Bodas de Sangre',
            'description' => 'Obra clásica de teatro.',
            'starts_at' => now()->addDays(4)->setTime(19, 0),
            'price_info' => '12€',
            'is_free' => false,
        ]);
        $paidTheater->categories()->attach($theater->id, ['is_primary' => true]);

        // Filtro por provincia + categoría + gratis + búsqueda + hoy
        $this->getJson('/api/v1/events?province=Burgos&category=musica&free=1&search=Folk&date=today')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Concierto Folk en la Plaza')
            ->assertJsonPath('data.0.is_free', true)
            ->assertJsonPath('data.0.primary_category.slug', 'musica');

        // Filtro geográfico "Cerca de mí" en Burgos (radio 15 km excluye León)
        $this->getJson('/api/v1/events?lat=42.3410&lng=-3.7010&radius=15')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $freeConcert->id)
            ->assertJsonStructure(['data' => [['distance_km']]]);
    }

    public function test_event_detail_includes_cached_open_meteo_weather(): void
    {
        Cache::flush();

        $eventDate = now()->addDays(2)->setTime(18, 0);
        $dateStr = $eventDate->format('Y-m-d');

        Http::fake([
            'api.open-meteo.com/*' => Http::response([
                'daily' => [
                    'time' => [$dateStr],
                    'weather_code' => [0],
                    'temperature_2m_max' => [21.5],
                    'temperature_2m_min' => [11.5],
                    'precipitation_probability_max' => [10],
                ],
            ], 200),
        ]);

        $venue = Venue::create([
            'name' => 'Paseo del Espolón',
            'city' => 'Burgos',
            'province' => 'Burgos',
            'latitude' => 42.3401,
            'longitude' => -3.7019,
        ]);

        $event = Event::create([
            'venue_id' => $venue->id,
            'title' => 'Festival de Teatro de Calle',
            'starts_at' => $eventDate,
            'is_free' => true,
        ]);

        $first = $this->getJson("/api/v1/events/{$event->id}");
        $first->assertOk()
            ->assertJsonPath('data.weather.label', 'Despejado')
            ->assertJsonPath('data.weather.recommendation', 'Ideal al aire libre')
            ->assertJsonPath('data.weather.temperature_max', 21.5)
            ->assertJsonPath('data.weather.is_rainy', false);

        // Segunda llamada debe servirse desde caché (solo 1 petición HTTP total)
        $this->getJson("/api/v1/events/{$event->id}")->assertOk();
        Http::assertSentCount(1);
    }

    public function test_event_ics_endpoint_returns_valid_icalendar_download(): void
    {
        $venue = Venue::create([
            'name' => 'Museo de Burgos',
            'address' => 'C/ Miranda, 13',
            'city' => 'Burgos',
            'province' => 'Burgos',
        ]);

        $event = Event::create([
            'venue_id' => $venue->id,
            'title' => 'Exposición de Arte Contemporáneo',
            'description' => 'Muestra temporal con visita guiada.',
            'source_url' => 'https://cultura.jcyl.es/evento/1',
            'starts_at' => now()->addDays(3)->setTime(11, 0),
            'ends_at' => now()->addDays(3)->setTime(13, 0),
        ]);

        $response = $this->get("/api/v1/events/{$event->id}/ics");

        $response->assertOk();
        $this->assertStringContainsString('text/calendar', (string) $response->headers->get('Content-Type'));
        $content = (string) $response->getContent();
        $this->assertStringContainsString('BEGIN:VCALENDAR', $content);
        $this->assertStringContainsString('BEGIN:VEVENT', $content);
        $this->assertStringContainsString('SUMMARY:Exposición de Arte Contemporáneo', $content);
        $this->assertStringContainsString('LOCATION:Museo de Burgos\, C/ Miranda\, 13\, Burgos\, Burgos', $content);
        $this->assertStringContainsString('END:VCALENDAR', $content);
    }

    public function test_venue_detail_and_transparency_stats_endpoints(): void
    {
        $user = User::factory()->create(['name' => 'Ana']);
        $venue = Venue::create([
            'name' => 'Teatro Calderón',
            'city' => 'Valladolid',
            'province' => 'Valladolid',
            'latitude' => 41.6532,
            'longitude' => -4.7245,
        ]);

        Event::create([
            'venue_id' => $venue->id,
            'title' => 'Ópera en Valladolid',
            'starts_at' => now()->addDays(5),
        ]);

        Review::create([
            'user_id' => $user->id,
            'venue_id' => $venue->id,
            'rating' => 5,
            'comment' => 'Espectacular.',
        ]);

        SyncLog::create([
            'source' => 'jcyl_open_data',
            'status' => 'success',
            'records_fetched' => 100,
            'records_created' => 100,
            'records_updated' => 0,
            'synced_at' => now(),
        ]);

        $this->getJson("/api/v1/venues/{$venue->id}")
            ->assertOk()
            ->assertJsonPath('data.average_rating', 5)
            ->assertJsonPath('data.reviews_count', 1)
            ->assertJsonCount(1, 'data.reviews')
            ->assertJsonCount(1, 'data.upcoming_events');

        $transparency = $this->getJson('/api/v1/stats/transparency');
        $transparency->assertOk()
            ->assertJsonPath('total_active_events', 1)
            ->assertJsonPath('total_venues', 1)
            ->assertJsonCount(9, 'by_province')
            ->assertJsonPath('last_sync.status', 'success');
    }
}
