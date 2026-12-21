<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Event;
use App\Models\Review;
use App\Models\User;
use App\Models\Venue;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OpenDataSyncAndAdminApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
    }

    public function test_non_admin_user_receives_403_on_admin_endpoints(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/admin/sync')->assertForbidden();
        $this->getJson('/api/v1/admin/sync-logs')->assertForbidden();
        $this->getJson('/api/v1/admin/stats')->assertForbidden();
    }

    public function test_admin_sync_normalizes_jcyl_records_and_updates_idempotently(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        Http::fake([
            'analisis.datosabiertos.jcyl.es/*' => Http::response([
                'total_count' => 2,
                'results' => [
                    [
                        'id_evento' => 1285705996166,
                        'titulo' => 'Se necesitan superhéroes',
                        'descripcion' => '<p>&iexcl;Taller infantil de teatro!</p>',
                        'tematica' => 'Taller',
                        'categoria' => 'Otros',
                        'destinatarios' => 'Público infantil',
                        'fecha_inicio' => '2026-12-28',
                        'hora_inicio' => '12:00',
                        'hora_fin' => '13:00',
                        'precio' => 'Gratuito',
                        'imagen_evento_ampliada' => 'https://datosabiertos.jcyl.es/img/superheroes.png?a=1&amp;b=2',
                        'enlace_contenido' => 'https://cultura.jcyl.es/evento/1285705996166',
                        'lugar_celebracion' => 'Biblioteca María Teresa León',
                        'calle' => 'Plaza Sierra Nevada, 6',
                        'cp' => '09007',
                        'nombre_localidad' => 'Burgos',
                        'nombre_provincia' => 'Burgos',
                        'latitud' => 42.3568314,
                        'longitud' => -3.6678457,
                    ],
                    [
                        'id_evento' => 1285696483892,
                        'titulo' => 'Jugando con los cuentos',
                        'descripcion' => '<p>Cuentacuentos en biblioteca.</p>',
                        'tematica' => 'Cuentacuentos',
                        'categoria' => 'Libros y Lectura',
                        'destinatarios' => 'Público infantil',
                        'fecha_inicio' => '2026-12-29',
                        'hora_inicio' => '17:30 h.',
                        'precio' => null, // Precio vacío => is_free debe ser false
                        'lugar_celebracion' => 'Biblioteca de Castilla y León',
                        'nombre_localidad' => 'Valladolid',
                        'nombre_provincia' => 'Valladolid',
                        'posicion' => ['lat' => 41.6574631, 'lon' => -4.7297913],
                    ],
                ],
            ], 200),
        ]);

        // Primera sincronización: crea 2 eventos
        $this->postJson('/api/v1/admin/sync')
            ->assertOk()
            ->assertJsonPath('data.status', 'success')
            ->assertJsonPath('data.records_fetched', 2)
            ->assertJsonPath('data.records_created', 2)
            ->assertJsonPath('data.records_updated', 0);

        $firstEvent = Event::where('external_id', 'jcyl-1285705996166-202612281200')->firstOrFail();
        $secondEvent = Event::where('external_id', 'jcyl-1285696483892-202612291730')->firstOrFail();

        // Verifica decodificación HTML en URL y descripción
        $this->assertEquals('https://datosabiertos.jcyl.es/img/superheroes.png?a=1&b=2', $firstEvent->image_url);
        $this->assertEquals('¡Taller infantil de teatro!', $firstEvent->description);

        // Regla estricta de gratuidad: 'Gratuito' => true, null => false
        $this->assertTrue($firstEvent->is_free);
        $this->assertFalse($secondEvent->is_free);

        // Parseo de hora con formato '17:30 h.'
        $this->assertEquals('17:30', $secondEvent->starts_at->format('H:i'));

        // Multi-categoría: talleres (primaria) + infantil (secundaria)
        $this->assertEquals('talleres', $firstEvent->primaryCategory()->firstOrFail()->slug);
        $this->assertTrue($firstEvent->categories()->where('slug', 'infantil')->exists());

        // Segunda sincronización: actualiza los 2 sin duplicar
        $this->postJson('/api/v1/admin/sync')
            ->assertOk()
            ->assertJsonPath('data.records_created', 0)
            ->assertJsonPath('data.records_updated', 2);

        $this->assertDatabaseCount('events', 2);
        $this->assertDatabaseCount('sync_logs', 2);

        $this->getJson('/api/v1/admin/sync-logs')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_failed_external_sync_records_error_log(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        Http::fake([
            'analisis.datosabiertos.jcyl.es/*' => Http::response(['error' => 'Service Unavailable'], 503),
        ]);

        $this->postJson('/api/v1/admin/sync')
            ->assertStatus(502)
            ->assertJsonPath('data.status', 'error');

        $this->assertDatabaseHas('sync_logs', ['status' => 'error']);
    }

    public function test_artisan_plancyl_sync_command_succeeds(): void
    {
        Http::fake([
            'analisis.datosabiertos.jcyl.es/*' => Http::response([
                'total_count' => 1,
                'results' => [[
                    'id_evento' => 999001,
                    'titulo' => 'Concierto de Prueba CLI',
                    'categoria' => 'Conciertos',
                    'fecha_inicio' => '2026-12-31',
                    'hora_inicio' => '19:00',
                    'precio' => 'Entrada libre',
                    'lugar_celebracion' => 'Plaza Mayor',
                    'nombre_localidad' => 'Salamanca',
                    'nombre_provincia' => 'Salamanca',
                ]],
            ], 200),
        ]);

        $this->artisan('plancyl:sync --limit=10')
            ->expectsOutputToContain('Sincronización completada [jcyl_open_data]: 1 obtenidos, 1 creados, 0 actualizados.')
            ->assertExitCode(0);

        $this->assertDatabaseHas('events', [
            'external_id' => 'jcyl-999001-202612311900',
            'is_free' => true,
        ]);
    }

    public function test_admin_can_crud_manual_events_and_moderate_reviews(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($admin);

        $music = Category::where('slug', 'musica')->firstOrFail();
        $infantil = Category::where('slug', 'infantil')->firstOrFail();

        // Crear evento manual con venue embebido
        $created = $this->postJson('/api/v1/admin/events', [
            'title' => 'Concierto Solidario de Navidad',
            'description' => 'Evento creado manualmente desde el panel.',
            'starts_at' => now()->addDays(4)->toIso8601String(),
            'price_info' => '0 €',
            'is_free' => true,
            'venue' => [
                'name' => 'Fórum Evolución',
                'city' => 'Burgos',
                'province' => 'Burgos',
                'latitude' => 42.3395,
                'longitude' => -3.6968,
            ],
            'category_ids' => [$music->id, $infantil->id],
            'primary_category_id' => $music->id,
        ]);

        $created->assertCreated()
            ->assertJsonPath('data.is_custom', true)
            ->assertJsonPath('data.primary_category.slug', 'musica');

        $eventId = $created->json('data.id');
        $venueId = $created->json('data.venue.id');

        // Editar evento manual
        $this->patchJson("/api/v1/admin/events/{$eventId}", [
            'title' => 'Concierto Solidario Actualizado',
            'is_free' => false,
            'price_info' => '5€',
        ])->assertOk()
            ->assertJsonPath('data.title', 'Concierto Solidario Actualizado')
            ->assertJsonPath('data.is_free', false);

        // Moderar reseña de cualquier usuario
        $review = Review::create([
            'user_id' => $user->id,
            'venue_id' => $venueId,
            'rating' => 1,
            'comment' => 'Spam inapropiado',
        ]);

        $this->deleteJson("/api/v1/admin/reviews/{$review->id}")->assertOk();
        $this->assertDatabaseCount('reviews', 0);

        // Eliminar evento
        $this->deleteJson("/api/v1/admin/events/{$eventId}")->assertOk();
        $this->assertDatabaseCount('events', 0);

        // Stats admin
        $this->getJson('/api/v1/admin/stats')
            ->assertOk()
            ->assertJsonStructure(['total_events', 'active_events', 'custom_events', 'total_venues', 'total_users', 'total_reviews', 'last_sync']);
    }
}
