# Especificaciones Técnicas: PlanCyL (Contexto de Desarrollo)

Este documento recopila la arquitectura, el diseño visual, el esquema de base de datos, las migraciones de Laravel, los modelos Eloquent, el contrato de la API REST, la estructura de carpetas y las instrucciones de trabajo para **PlanCyL** (Agenda Cultural Inteligente de Castilla y León). Está estructurado para servir como guía maestra en entornos de desarrollo asistidos por IA (como **AntiGravity**).

> **REGLAS DE TRABAJO (DIARIO Y CONTROL DE VERSIONES):**
> 1. Existe un archivo complementario llamado `docs/diario_plancyl.md`. **Cada vez que se complete una fase o hito importante**, se debe añadir una nueva entrada en dicho archivo indicando la fecha, lo que se ha implementado, los comandos/decisiones técnicas relevantes, los problemas resueltos y el siguiente paso inmediato.
> 2. **Git / GitHub:** Tras actualizar `docs/diario_plancyl.md` al finalizar cada fase o hito, se debe hacer **commit y push al repositorio de GitHub** con un mensaje descriptivo (formato recomendado: *Conventional Commits*, p. ej. `feat(fase-1): inicializar backend laravel, migraciones y seeders`).

## 1. Visión General y Stack Tecnológico

* **Nombre del proyecto:** PlanCyL — Agenda Cultural Inteligente de Castilla y León.
* **Arquitectura:** Desacoplada (*headless*). Backend API REST en Laravel + Frontend SPA *mobile-first* en React.
* **Frontend:**
  * React + Vite + Tailwind CSS (*mobile-first*).
  * Enrutamiento: `react-router-dom`.
  * Iconografía: `lucide-react`.
  * Mapas interactivos: `leaflet` + OpenStreetMap (sin APIs de pago).
  * Gráficos (Panel de Transparencia): `recharts`.
  * Exportación de imágenes (*Cartel / Resumen del finde* 9:16): `html-to-image`.
  * Cliente HTTP: `axios` (o `fetch` encapsulado con interceptor Bearer token).
* **Backend:**
  * PHP + Laravel (API REST v1, Eloquent ORM, Migraciones, Seeders, Caché, Scheduler).
  * Autenticación: **Laravel Sanctum** (tokens Bearer) con roles (`user` | `admin`).
* **Base de datos:** MySQL 8.x.
* **APIs Externas:**
  * **Junta de Castilla y León (Datos Abiertos v2.1):** `analisis.datosabiertos.jcyl.es` (consumida mediante patrón adaptador / *Adapter Pattern* para facilitar futura escalabilidad a otras regiones, sincronizada a copia local en MySQL).
  * **Open-Meteo API:** Previsión meteorológica cruzada por coordenadas y fecha del evento (sin tabla en MySQL; cacheada 3 horas en Laravel con `Cache::remember`).

## 2. Identidad Visual y Sistema de Diseño

* **Paleta de colores:**
  * **Índigo profundo (Principal):** `#2E1065` (claro) / `#8B5CF6` (oscuro).
  * **Ocre / Ámbar dorado (Acento):** `#D97706` (claro) / `#F59E0B` (oscuro).
  * **Verde esmeralda (Complementario):** `#0D9488` (claro) / `#14B8A6` (oscuro).
  * **Fondos:** Crema suave `#FAF9F6` / `#F8F7F4` y `#FFFFFF` (claro); azul pizarra `#0F172A` y `#1E293B` (oscuro).
* **Tipografía:**
  * Títulos y marca: *Plus Jakarta Sans* / *Outfit*.
  * Cuerpo e interfaz: *Inter*.
* **Tema claro/oscuro:** Sincronizado con `prefers-color-scheme` y persistido en `localStorage` desde el cliente (no se almacena en MySQL).
* **Logotipo definitivo (*"El telón y la torre"*):**
  * **Isotipo:** Monocromo en índigo (`#2E1065`) con espacio negativo transparente (telón abierto enmarcando la silueta de una torre regional y una estrella en índigo). Diseño modular pensado para intercambiar la silueta central si el proyecto se expande a otras regiones.
  * **Tipografía de marca:** Geométrica, limpia y legible (sin ligaduras caligráficas). `"Plan"` en `#2E1065` y `"CyL"` en `#D97706`.
  * **Tagline:** `"AGENDA CULTURAL DE CASTILLA Y LEÓN"`.
* **Referencias gráficas en `/docs`:**
  * `docs/logo_plancyl_definitivo.jpeg`: identidad visual y logotipo definitivo (fuente de verdad para marca y paleta).
  * `docs/mockup_movil_explorar_detalle.jpeg`, `docs/mockup_movil_mapa_agenda.jpeg` y `docs/mockup_escritorio_oscuro.jpeg`: referencias de estructura y UX (maquetar aplicando la paleta y el logotipo definitivos, no el branding naranja preliminar).

## 3. Estructura de Carpetas Recomendada

### 3.1. Backend (`/backend` - Laravel)
```text
backend/
├── app/
│   ├── Console/Commands/SyncCulturalEvents.php   # Comando php artisan plancyl:sync
│   ├── Http/
│   │   ├── Controllers/Api/V1/
│   │   │   ├── AuthController.php
│   │   │   ├── EventController.php
│   │   │   ├── VenueController.php
│   │   │   ├── CategoryController.php
│   │   │   ├── AgendaController.php
│   │   │   ├── ReviewController.php
│   │   │   ├── TransparencyController.php
│   │   │   └── AdminController.php
│   │   ├── Middleware/EnsureUserIsAdmin.php
│   │   ├── Requests/                             # FormRequests de validación
│   │   └── Resources/                            # API Resources (JSON limpio)
│   ├── Models/                                   # User, Venue, Event, Category, Review, SyncLog
│   └── Services/
│       ├── OpenData/
│       │   ├── CulturalDataAdapterInterface.php  # Contrato del Adapter Pattern
│       │   └── JcylOpenDataAdapter.php           # Implementación JCyL v2.1
│       ├── Weather/OpenMeteoService.php          # Cliente con caché 3h
│       └── IcsGeneratorService.php               # Generador RFC 5545 (.ics)
├── database/
│   ├── migrations/
│   └── seeders/                                  # CategorySeeder, AdminUserSeeder
└── routes/api.php                                # Rutas bajo prefijo /api/v1
```

### 3.2. Frontend (`/frontend` - React + Vite)
```text
frontend/
├── public/
│   └── logo-plancyl.svg
├── src/
│   ├── api/                                      # Cliente axios e interceptores
│   ├── components/
│   │   ├── layout/                               # Navbar, BottomNav (móvil), Footer
│   │   ├── events/                               # EventCard, EventFilters, WeatherBadge
│   │   ├── map/                                  # EventsMap (Leaflet)
│   │   ├── share/                                # WeekendPosterModal (html-to-image)
│   │   └── ui/                                   # Botones, badges, ThemeToggle
│   ├── context/                                  # AuthContext, ThemeContext
│   ├── hooks/                                    # useGeolocation, useEvents
│   ├── pages/
│   │   ├── HomePage.jsx                          # Explorador + filtros + mapa
│   │   ├── EventDetailPage.jsx                   # Detalle + tiempo + .ics + cómo llegar
│   │   ├── VenueDetailPage.jsx                   # Espacio + reseñas
│   │   ├── AgendaPage.jsx                        # Mi Agenda (próximos/pasados + cartel)
│   │   ├── TransparencyPage.jsx                  # Datos en vivo + Recharts
│   │   ├── AdminPage.jsx                         # Panel admin (sync, CRUD manual, moderación)
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── App.jsx
│   └── main.jsx
└── .env.example                                  # VITE_API_URL=http://localhost:8000/api/v1
```

## 4. Variables de Entorno Clave

### Backend (`.env`)
```env
APP_NAME=PlanCyL
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=plancyl
DB_USERNAME=root
DB_PASSWORD=

JCYL_OPEN_DATA_BASE_URL=https://analisis.datosabiertos.jcyl.es/api/explore/v2.1
OPEN_METEO_BASE_URL=https://api.open-meteo.com/v1/forecast
WEATHER_CACHE_TTL_MINUTES=180
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=PlanCyL
```

## 5. Esquema de Base de Datos (MySQL)

### Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    users ||--o{ reviews : "escribe"
    users ||--o{ saved_events : "guarda"
    events ||--o{ saved_events : "es guardado en"
    venues ||--o{ events : "alberga"
    venues ||--o{ reviews : "recibe"
    events ||--o{ category_event : "tiene"
    categories ||--o{ category_event : "clasifica"

    users {
        bigint id PK
        string name
        string email UK
        string password
        enum role "user | admin"
        string default_province "nullable"
        string avatar_url "nullable"
        timestamps created_updated
    }

    venues {
        bigint id PK
        string name
        string address "nullable"
        string city
        string province
        decimal latitude "10,7 nullable"
        decimal longitude "10,7 nullable"
        timestamps created_updated
    }

    events {
        bigint id PK
        bigint venue_id FK "nullable"
        string external_id UK "nullable"
        boolean is_custom "default false"
        string title
        text description "nullable"
        string image_url "nullable"
        string source_url "nullable"
        datetime starts_at
        datetime ends_at "nullable"
        string price_info "nullable"
        boolean is_free "default false"
        datetime synced_at "nullable"
        timestamps created_updated
    }

    categories {
        bigint id PK
        string name
        string slug UK
        string color_hex
        string icon "nullable"
        timestamps created_updated
    }

    category_event {
        bigint event_id PK,FK
        bigint category_id PK,FK
        boolean is_primary "default false"
    }

    saved_events {
        bigint user_id PK,FK
        bigint event_id PK,FK
        timestamps created_updated
    }

    reviews {
        bigint id PK
        bigint user_id FK
        bigint venue_id FK
        tinyint rating "1-5"
        text comment "nullable"
        timestamps created_updated
    }

    sync_logs {
        bigint id PK
        string source "jcyl_open_data"
        enum status "success | error"
        integer records_fetched "default 0"
        integer records_created "default 0"
        integer records_updated "default 0"
        text error_message "nullable"
        datetime synced_at
    }
```

### Decisiones Clave de Modelado

1. **Copia local de eventos:** Permite velocidad, funcionamiento ante caídas de la API de la JCyL, mezcla de eventos oficiales (`is_custom = false`) y manuales (`is_custom = true`), y relaciones directas en Eloquent.
2. **Categorías múltiples con una principal:** La tabla pivote `category_event` incluye `is_primary` para determinar el color/icono único del marcador en Leaflet y en las tarjetas, permitiendo filtrar por cualquier categoría secundaria.
3. **Reseñas en espacios (`venues`), no en eventos:** Evita perder valoraciones cuando los eventos caducan. Restricción `UNIQUE(user_id, venue_id)` (1 reseña editable por usuario y espacio).
4. **Mi Agenda (`saved_events`):** Pivote minimalista (`user_id`, `event_id`, `timestamps`) sin campos extra de notas.
5. **Previsión meteorológica sin BD:** Respuestas de Open-Meteo cacheadas en Laravel.

## 6. Migraciones de Laravel (Orden de Ejecución)

### 6.1. `add_plancyl_fields_to_users_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['user', 'admin'])->default('user')->after('password');
            $table->string('default_province')->nullable()->after('role');
            $table->string('avatar_url')->nullable()->after('default_province');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'default_province', 'avatar_url']);
        });
    }
};
```

### 6.2. `create_venues_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('venues', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('address')->nullable();
            $table->string('city');
            $table->string('province')->index();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();

            $table->index(['latitude', 'longitude']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('venues');
    }
};
```

### 6.3. `create_events_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venue_id')->nullable()->constrained('venues')->nullOnDelete();
            $table->string('external_id')->nullable()->unique();
            $table->boolean('is_custom')->default(false);
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->string('source_url')->nullable();
            $table->dateTime('starts_at')->index();
            $table->dateTime('ends_at')->nullable();
            $table->string('price_info')->nullable();
            $table->boolean('is_free')->default(false)->index();
            $table->dateTime('synced_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
```

### 6.4. `create_categories_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('color_hex', 7)->default('#2E1065');
            $table->string('icon')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
```

### 6.5. `create_category_event_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('category_event', function (Blueprint $table) {
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->boolean('is_primary')->default(false);

            $table->primary(['event_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_event');
    }
};
```

### 6.6. `create_saved_events_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('saved_events', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->timestamps();

            $table->primary(['user_id', 'event_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_events');
    }
};
```

### 6.7. `create_reviews_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('venue_id')->constrained('venues')->cascadeOnDelete();
            $table->unsignedTinyInteger('rating'); // Validar 1-5 en FormRequest
            $table->text('comment')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'venue_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
```

### 6.8. `create_sync_logs_table`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sync_logs', function (Blueprint $table) {
            $table->id();
            $table->string('source')->default('jcyl_open_data');
            $table->enum('status', ['success', 'error']);
            $table->unsignedInteger('records_fetched')->default(0);
            $table->unsignedInteger('records_created')->default(0);
            $table->unsignedInteger('records_updated')->default(0);
            $table->text('error_message')->nullable();
            $table->dateTime('synced_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_logs');
    }
};
```

## 7. Modelos Eloquent (Relaciones Clave)

* **`User`** (usa `HasApiTokens` de Sanctum):
  * `$fillable = ['name', 'email', 'password', 'role', 'default_province', 'avatar_url'];`
  * `savedEvents()`: `belongsToMany(Event::class, 'saved_events')->withTimestamps()`
  * `reviews()`: `hasMany(Review::class)`
  * `isAdmin(): bool`: `return $this->role === 'admin';`
* **`Venue`**:
  * `$fillable = ['name', 'address', 'city', 'province', 'latitude', 'longitude'];`
  * `events()`: `hasMany(Event::class)`
  * `reviews()`: `hasMany(Review::class)`
* **`Event`**:
  * `$fillable = ['venue_id', 'external_id', 'is_custom', 'title', 'description', 'image_url', 'source_url', 'starts_at', 'ends_at', 'price_info', 'is_free', 'synced_at'];`
  * `$casts = ['is_custom' => 'boolean', 'is_free' => 'boolean', 'starts_at' => 'datetime', 'ends_at' => 'datetime', 'synced_at' => 'datetime'];`
  * `venue()`: `belongsTo(Venue::class)`
  * `categories()`: `belongsToMany(Category::class, 'category_event')->withPivot('is_primary')`
  * `primaryCategory()`: `belongsToMany(Category::class, 'category_event')->withPivot('is_primary')->wherePivot('is_primary', true)`
  * `savedByUsers()`: `belongsToMany(User::class, 'saved_events')->withTimestamps()`
* **`Category`**:
  * `$fillable = ['name', 'slug', 'color_hex', 'icon'];`
  * `events()`: `belongsToMany(Event::class, 'category_event')->withPivot('is_primary')`
* **`Review`**:
  * `$fillable = ['user_id', 'venue_id', 'rating', 'comment'];`
  * `user()`: `belongsTo(User::class)`
  * `venue()`: `belongsTo(Venue::class)`
* **`SyncLog`**:
  * `$timestamps = false;`
  * `$fillable = ['source', 'status', 'records_fetched', 'records_created', 'records_updated', 'error_message', 'synced_at'];`
  * `$casts = ['synced_at' => 'datetime'];`

## 8. Contrato de la API REST (`/api/v1`)

### 8.1. Públicos (Sin autenticación)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/events` | Listado paginado con filtros (`?search=`, `?province=`, `?category=`, `?date=today|weekend`, `?free=1`, `?lat=&lng=&radius=`). |
| `GET` | `/api/v1/events/{id}` | Detalle completo del evento, `venue`, categorías y previsión del tiempo (`weather`). |
| `GET` | `/api/v1/events/{id}/ics` | Descarga directa del archivo estándar `.ics`. |
| `GET` | `/api/v1/venues/{id}` | Detalle del espacio cultural, puntuación media y reseñas. |
| `GET` | `/api/v1/categories` | Listado de categorías (`id`, `name`, `slug`, `color_hex`, `icon`). |
| `GET` | `/api/v1/stats/transparency` | Eventos activos por provincia, total y último `sync_log`. |

### 8.2. Autenticación (`Laravel Sanctum`)
| Método | Endpoint | Auth | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | No | Registro de usuario (`role` forzado a `'user'`). |
| `POST` | `/api/v1/auth/login` | No | Login y devolución de token. |
| `POST` | `/api/v1/auth/logout` | Sí | Revoca el token actual. |
| `GET` | `/api/v1/auth/me` | Sí | Perfil del usuario autenticado. |
| `PATCH` | `/api/v1/auth/me` | Sí | Actualizar `name`, `default_province` y `avatar_url`. |

### 8.3. Usuario Autenticado (`auth:sanctum`)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/agenda` | Eventos guardados en *Mi Agenda* (separados en `upcoming` y `past`). |
| `POST` | `/api/v1/agenda/{event_id}` | Guardar evento en *Mi Agenda*. |
| `DELETE` | `/api/v1/agenda/{event_id}` | Quitar evento de *Mi Agenda*. |
| `POST` | `/api/v1/venues/{venue_id}/reviews` | Crear o actualizar reseña (1-5 estrellas + comentario) del usuario en ese espacio. |
| `DELETE` | `/api/v1/reviews/{id}` | Eliminar la propia reseña. |

### 8.4. Administrador (`auth:sanctum` + middleware `admin`)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/v1/admin/sync` | Forzar sincronización manual con la API de Datos Abiertos de la JCyL. |
| `POST` | `/api/v1/admin/events` | Crear evento manual (`is_custom = true`). |
| `PATCH` | `/api/v1/admin/events/{id}` | Editar evento. |
| `DELETE` | `/api/v1/admin/events/{id}` | Eliminar evento. |
| `DELETE` | `/api/v1/admin/reviews/{id}` | Moderar / eliminar cualquier reseña. |
| `GET` | `/api/v1/admin/sync-logs` | Historial de sincronizaciones. |

## 9. Funcionalidades Avanzadas (Checklist de Implementación)

* [ ] Exportación `.ics` (Google / Apple Calendar).
* [ ] Botón *"Cómo llegar"* (enlace directo a Google Maps por coordenadas) y compartir nativo (*Web Share API*).
* [ ] Geolocalización *"Cerca de mí"* (`navigator.geolocation` + cálculo de distancia Haversine).
* [ ] Valoraciones y reseñas comunitarias en espacios culturales (`venues`).
* [ ] Generador de *"Cartel / Resumen del finde"* en formato Story 9:16 (`html-to-image`).
* [ ] Panel de Administración sencillo (`rol admin`).
* [ ] Panel de *"Transparencia / Datos en vivo"* (`recharts` + `sync_logs`).
* [ ] Modo claro/oscuro sincronizado con el sistema y selector manual en `localStorage`.

## 10. Protocolo de Diario de Proyecto y Git (GitHub)

Al finalizar cada fase de la planificación (Fase 1, Fase 2, Fase 3, Fase 4 y Fase 5) o cualquier hito técnico relevante:
1. Abrir `docs/diario_plancyl.md`.
2. Añadir una nueva entrada usando la plantilla incluida en dicho archivo.
3. Registrar: **Fecha**, **Fase / Hito**, **Qué se ha completado**, **Decisiones técnicas / cambios** y **Próximo paso**.
4. **Control de versiones en GitHub:** Ejecutar `git add .`, `git commit -m "tipo(fase): resumen breve"` y `git push origin <rama>` para mantener el repositorio remoto siempre actualizado.