<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Review;
use App\Models\User;
use App\Models\Venue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AgendaAndReviewsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_manage_agenda_split_into_upcoming_and_past(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $upcoming = Event::create([
            'title' => 'Concierto Próximo',
            'starts_at' => now()->addDays(3),
        ]);

        $past = Event::create([
            'title' => 'Exposición Pasada',
            'starts_at' => now()->subDays(5),
        ]);

        $this->postJson("/api/v1/agenda/{$upcoming->id}")
            ->assertCreated()
            ->assertJsonPath('saved', true);

        $this->postJson("/api/v1/agenda/{$past->id}")
            ->assertCreated();

        $this->getJson('/api/v1/agenda')
            ->assertOk()
            ->assertJsonCount(1, 'upcoming')
            ->assertJsonCount(1, 'past')
            ->assertJsonPath('upcoming.0.id', $upcoming->id)
            ->assertJsonPath('past.0.id', $past->id);

        // El listado público marca is_saved=true para el usuario autenticado
        $this->getJson('/api/v1/events')
            ->assertOk()
            ->assertJsonPath('data.0.is_saved', true);

        $this->deleteJson("/api/v1/agenda/{$upcoming->id}")
            ->assertOk()
            ->assertJsonPath('saved', false);

        $this->getJson('/api/v1/agenda')
            ->assertOk()
            ->assertJsonCount(0, 'upcoming')
            ->assertJsonCount(1, 'past');
    }

    public function test_user_can_upsert_and_delete_own_review_but_not_others(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $venue = Venue::create([
            'name' => 'Biblioteca de Castilla y León',
            'city' => 'Valladolid',
            'province' => 'Valladolid',
        ]);

        Sanctum::actingAs($owner);

        // Crear reseña (201)
        $created = $this->postJson("/api/v1/venues/{$venue->id}/reviews", [
            'rating' => 4,
            'comment' => 'Muy buen ambiente.',
        ]);
        $created->assertCreated()->assertJsonPath('data.rating', 4);
        $reviewId = $created->json('data.id');

        // Actualizar la misma reseña mediante upsert (200, sin duplicar fila)
        $this->postJson("/api/v1/venues/{$venue->id}/reviews", [
            'rating' => 5,
            'comment' => '¡Aún mejor en mi segunda visita!',
        ])->assertOk()->assertJsonPath('data.rating', 5);

        $this->assertDatabaseCount('reviews', 1);

        // Otro usuario no puede eliminar la reseña ajena
        Sanctum::actingAs($other);
        $this->deleteJson("/api/v1/reviews/{$reviewId}")->assertForbidden();

        // El propietario sí puede eliminarla
        Sanctum::actingAs($owner);
        $this->deleteJson("/api/v1/reviews/{$reviewId}")->assertOk();
        $this->assertDatabaseCount('reviews', 0);
    }
}
