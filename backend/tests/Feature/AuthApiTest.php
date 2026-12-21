<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_role_is_forced_to_user(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Lucía García',
            'email' => 'lucia@example.com',
            'password' => 'Secret1234!',
            'password_confirmation' => 'Secret1234!',
            'role' => 'admin', // Debe ignorarse y forzarse a 'user'
            'default_province' => 'Burgos',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role', 'default_province']])
            ->assertJsonPath('user.role', 'user')
            ->assertJsonPath('user.default_province', 'Burgos');

        $this->assertDatabaseHas('users', [
            'email' => 'lucia@example.com',
            'role' => 'user',
        ]);
    }

    public function test_user_can_login_fetch_profile_update_profile_and_logout(): void
    {
        User::factory()->create([
            'name' => 'Carlos Ruiz',
            'email' => 'carlos@example.com',
            'password' => 'Secret1234!',
            'role' => 'user',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'carlos@example.com',
            'password' => 'Secret1234!',
        ]);

        $login->assertOk()->assertJsonStructure(['token', 'user']);
        $token = $login->json('token');

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'carlos@example.com');

        $this->withToken($token)
            ->patchJson('/api/v1/auth/me', [
                'name' => 'Carlos Ruiz Pérez',
                'default_province' => 'Valladolid',
                'avatar_url' => 'https://example.com/avatar.png',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Carlos Ruiz Pérez')
            ->assertJsonPath('data.default_province', 'Valladolid');

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'carlos@example.com',
            'password' => 'Secret1234!',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'carlos@example.com',
            'password' => 'WrongPassword!',
        ])->assertUnprocessable();
    }
}
