<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Event;
use App\Models\Review;
use App\Models\SyncLog;
use App\Models\User;
use App\Models\Venue;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase1FoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_v1_health_endpoint_returns_ok(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertOk()
            ->assertJson([
                'app' => 'PlanCyL',
                'status' => 'ok',
                'version' => 'v1',
            ]);
    }

    public function test_database_seeder_is_idempotent_and_creates_base_records(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('categories', 9);
        $this->assertDatabaseHas('users', [
            'email' => 'admin@plancyl.es',
            'role' => 'admin',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'demo@plancyl.es',
            'role' => 'user',
        ]);
    }

    public function test_core_eloquent_relationships_and_schema_work(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::where('email', 'demo@plancyl.es')->firstOrFail();
        $admin = User::where('email', 'admin@plancyl.es')->firstOrFail();
        $this->assertFalse($user->isAdmin());
        $this->assertTrue($admin->isAdmin());

        $venue = Venue::create([
            'name' => 'Teatro Principal',
            'address' => 'Paseo del Espolón, s/n',
            'city' => 'Burgos',
            'province' => 'Burgos',
            'latitude' => 42.3408123,
            'longitude' => -3.7001234,
        ]);

        $event = Event::create([
            'venue_id' => $venue->id,
            'external_id' => 'jcyl-demo-001',
            'is_custom' => false,
            'title' => 'Concierto Acústico: Folk en la Plaza',
            'starts_at' => now()->addDays(2),
            'price_info' => 'Gratuito',
            'is_free' => true,
            'synced_at' => now(),
        ]);

        $music = Category::where('slug', 'musica')->firstOrFail();
        $event->categories()->attach($music->id, ['is_primary' => true]);
        $user->savedEvents()->attach($event->id);

        Review::create([
            'user_id' => $user->id,
            'venue_id' => $venue->id,
            'rating' => 5,
            'comment' => 'Acústica excelente en pleno centro.',
        ]);

        SyncLog::create([
            'source' => 'jcyl_open_data',
            'status' => 'success',
            'records_fetched' => 10,
            'records_created' => 10,
            'records_updated' => 0,
            'synced_at' => now(),
        ]);

        $this->assertTrue($event->fresh()->is_free);
        $this->assertEquals('musica', $event->primaryCategory()->firstOrFail()->slug);
        $this->assertCount(1, $user->savedEvents);
        $this->assertCount(1, $venue->reviews);
        $this->assertDatabaseCount('sync_logs', 1);
    }
}
