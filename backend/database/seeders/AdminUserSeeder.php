<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = env('PLANCYL_ADMIN_EMAIL', 'admin@plancyl.es');
        $adminPassword = env('PLANCYL_ADMIN_PASSWORD', 'PlanCyL2026!');

        User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Administrador PlanCyL',
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
                'default_province' => 'Burgos',
            ]
        );

        User::updateOrCreate(
            ['email' => 'demo@plancyl.es'],
            [
                'name' => 'Usuario Demo',
                'password' => Hash::make('PlanCyL2026!'),
                'role' => 'user',
                'default_province' => 'Burgos',
            ]
        );
    }
}
