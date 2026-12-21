<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Música', 'slug' => 'musica', 'color_hex' => '#7C3AED', 'icon' => 'music'],
            ['name' => 'Teatro y Artes Escénicas', 'slug' => 'teatro', 'color_hex' => '#DC2626', 'icon' => 'drama'],
            ['name' => 'Exposiciones', 'slug' => 'exposiciones', 'color_hex' => '#D97706', 'icon' => 'palette'],
            ['name' => 'Cine', 'slug' => 'cine', 'color_hex' => '#2563EB', 'icon' => 'clapperboard'],
            ['name' => 'Infantil y Familiar', 'slug' => 'infantil', 'color_hex' => '#0284C7', 'icon' => 'sparkles'],
            ['name' => 'Talleres y Cursos', 'slug' => 'talleres', 'color_hex' => '#0D9488', 'icon' => 'wrench'],
            ['name' => 'Literatura y Conferencias', 'slug' => 'literatura', 'color_hex' => '#4F46E5', 'icon' => 'book-open'],
            ['name' => 'Patrimonio y Visitas', 'slug' => 'patrimonio', 'color_hex' => '#9333EA', 'icon' => 'landmark'],
            ['name' => 'Otros', 'slug' => 'otros', 'color_hex' => '#2E1065', 'icon' => 'calendar'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
