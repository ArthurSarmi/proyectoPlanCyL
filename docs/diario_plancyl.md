# Diario de Desarrollo: PlanCyL

Bitácora de seguimiento del proyecto **PlanCyL — Agenda Cultural Inteligente de Castilla y León** (Módulo DAW).  
**Instrucción:** Al finalizar cada fase o hito relevante, añadir una nueva entrada siguiendo la plantilla del final de este documento.

---

## Entradas del Diario

### [2026-12-21] — Fase 0: Definición, Identidad Visual y Especificaciones Técnicas
* **Estado:** ✅ Completada
* **Resumen de lo realizado:**
  * Definición del alcance funcional de **PlanCyL** (explorador con filtros, mapa Leaflet, Open-Meteo, Mi Agenda y 8 funcionalidades avanzadas).
  * Selección del stack tecnológico: **Laravel (API REST + Sanctum + MySQL)** + **React + Vite + Tailwind CSS** (*mobile-first*).
  * Cierre de identidad visual y logotipo definitivo (*"El telón y la torre"*, isotipo monocromo en índigo `#2E1065` con negativo transparente y tipografía limpia `"Plan"` en índigo / `"CyL"` en ocre `#D97706`).
  * Diseño completo del esquema de base de datos MySQL (8 tablas: `users`, `venues`, `events`, `categories`, `category_event`, `saved_events`, `reviews`, `sync_logs`).
  * Redacción de las 8 migraciones de Laravel, relaciones de los modelos Eloquent, estructura de carpetas y contrato de endpoints `/api/v1`.
  * Creación de `anteproyecto_plancyl.md`, `especificaciones_tecnicas_plancyl.md` y este diario (`diario_plancyl.md`).
* **Decisiones técnicas clave:**
  * Copia local sincronizada de los eventos de la JCyL en MySQL (mayor velocidad y resiliencia ante caídas de la API externa).
  * Categorías múltiples mediante `category_event` con el flag `is_primary` para color/icono único en mapa y tarjetas.
  * Reseñas vinculadas a espacios culturales (`venues`) en lugar de eventos efímeros (`UNIQUE(user_id, venue_id)`).
  * Previsión meteorológica de Open-Meteo cacheada en Laravel (sin tabla en MySQL).
  * Campo booleano indexado `is_free` en `events` (además de `price_info`) para que el filtro de eventos gratuitos (`?free=1`) sea exacto y rápido.
* **Próximo paso (Fase 1):**
  * Inicializar los repositorios/carpetas `/backend` (Laravel + Sanctum) y `/frontend` (React + Vite + Tailwind), configurar `.env`, ejecutar las migraciones en MySQL y crear los seeders base (`CategorySeeder`, `AdminUserSeeder`).

### [2026-12-21] — Fase 1: Entorno, Base de Datos, Seeders, Frontend Base y Docker
* **Estado:** ✅ Completada
* **Resumen de lo realizado:**
  * Inicialización del repositorio Git (`main`) enlazado a `https://github.com/ArthurSarmi/proyectoPlanCyL.git` y creación de `.gitignore` y `README.md`.
  * Normalización de nombres de documentos e imágenes en `docs/` y adición del campo indexado `is_free` en `events`.
  * Creación de `/backend` con **Laravel 13** + **Laravel Sanctum 4.5**, configuración de CORS (`config/cors.php`), configuración propia (`config/plancyl.php`), middleware `EnsureUserIsAdmin` (`admin`) y prefijo `/api/v1` con endpoint de salud (`/api/v1/health`).
  * Implementación de las **8 migraciones** en orden de dependencias, los **6 modelos Eloquent** (`User`, `Venue`, `Event`, `Category`, `Review`, `SyncLog`) con sus relaciones y los seeders idempotentes (`CategorySeeder`, `AdminUserSeeder`).
  * Creación de `/frontend` con **React 19 + Vite 8 + Tailwind CSS v4**, instalación de dependencias (`react-router-dom`, `lucide-react`, `leaflet`, `recharts`, `html-to-image`, `axios`), configuración del sistema de diseño PlanCyL, tema claro/oscuro (`ThemeContext`), base de `AuthContext`, cliente Axios y logotipo vectorial `public/logo-plancyl.svg`.
  * Configuración dual **Laragon + Docker** (`docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`) para alternar sin fricción entre el instituto y el ordenador personal.
  * Verificación automática con PHPUnit (5 tests, 14 aserciones en verde) y `npm run build` en frontend (0 errores).
* **Decisiones técnicas / Problemas resueltos:**
  * Se invocó `npm.cmd` en Windows PowerShell debido a la política de ejecución de scripts `.ps1` del equipo del instituto.
  * Se añadieron variables `PLANCYL_ADMIN_EMAIL` / `PLANCYL_ADMIN_PASSWORD` en `.env.example` para mantener el seeder configurable.
  * Nota pendiente local: al no estar iniciado el servicio MySQL de Laragon en esta sesión, las migraciones/seeders se validaron mediante PHPUnit; basta con arrancar MySQL en Laragon y ejecutar `php artisan migrate --seed`.
* **Próximo paso (Fase 2):**
  * Inspeccionar el dataset real de la API v2.1 de Datos Abiertos de la JCyL, implementar el patrón adaptador (`CulturalDataAdapterInterface` + `JcylOpenDataAdapter`) con el comando `php artisan plancyl:sync`, servicio `OpenMeteoService` cacheado, generador `.ics`, autenticación Sanctum y endpoints públicos/privados `/api/v1`.

### [2026-12-21] — Fase 2: Backend, Datos Abiertos JCyL, Open-Meteo y API REST `/api/v1`
* **Estado:** ✅ Completada
* **Resumen de lo realizado:**
  * Inspección del dataset real de la JCyL (`eventos-de-la-agenda-cultural-categorizados-y-geolocalizados`) en la API v2.1 y sus facetas de categorías, temáticas y provincias.
  * Implementación del patrón adaptador (`CulturalDataAdapterInterface`, `JcylOpenDataAdapter` y `CulturalEventSyncService`) con el comando `php artisan plancyl:sync` y programación automática cada **6 horas** en `routes/console.php`.
  * Implementación de `OpenMeteoService` (previsión cruzada por coordenadas y fecha con caché de 3 horas y recomendaciones prácticas) e `IcsGeneratorService` (descarga estándar RFC 5545 `.ics`).
  * Implementación completa de los **8 controladores** (`/api/v1`), **6 FormRequests** y **6 API Resources** (24 rutas): exploración con filtros combinados + distancia Haversine (*"Cerca de mí"*), detalle con meteorología, descarga `.ics`, espacios culturales + reseñas comunitarias, autenticación Sanctum, *Mi Agenda* (`upcoming`/`past`), estadísticas de transparencia y panel admin (sync, CRUD manual, moderación y logs).
  * Creación de la base de datos `plancyl` en MySQL 8.4 (Laragon), ejecución de migraciones + seeders y primera sincronización real: **376 eventos reales de Castilla y León** importados sin pérdida.
  * Batería de pruebas automáticas (Feature tests con `Http::fake()` para JCyL y Open-Meteo): **20 tests y 142 aserciones en verde**.
* **Decisiones técnicas / Problemas resueltos:**
  * Las URLs de imagen de la JCyL superan los 255 caracteres (~315) y traen `&amp;` escapado: se añadió la migración `alter_event_url_columns_to_text` y decodificación HTML en `JcylOpenDataAdapter`.
  * Los eventos de la JCyL con múltiples sesiones repiten el mismo `id_evento` en distintas fechas: se compuso `external_id` como `jcyl-{id_evento}-{YYYYMMDDHHii}` para preservar las 376 sesiones manteniendo sincronizaciones 100% idempotentes.
  * Regla estricta para `is_free`: solo se marca `true` cuando el texto de precio indica explícitamente gratuidad (`gratis`, `gratuito`, `entrada libre`, `0 €`), nunca cuando viene vacío.
* **Próximo paso (Fase 3):**
  * Desarrollar el Frontend *Core* (*mobile-first* en React + Tailwind con la paleta e identidad definitiva PlanCyL): layout responsive (`Navbar` + `BottomNav`), explorador con filtros, mapa interactivo Leaflet con pines por categoría, vistas de detalle de evento (con Open-Meteo, `.ics` y *"Cómo llegar"*), detalle de espacio cultural, autenticación y *Mi Agenda*.

### [2026-12-21] — Fase 3: Frontend Core (*Mobile-First*, Explorador, Mapa Leaflet, Open-Meteo y Mi Agenda)
* **Estado:** ✅ Completada
* **Resumen de lo realizado:**
  * Capa de comunicación API (`src/api/client.js`, `src/api/plancylApi.js`), utilidades de formato/Google Maps (`src/utils/formatters.js`) y `AuthContext` completo con sincronización global de favoritos (`savedIds`) y manejo de expiración de token (401).
  * Layout responsive *mobile-first* (`AppLayout`, `BrandLogo`, `ThemeToggle`, `CategoryIcon`, `ProtectedRoute`): cabecera sticky con navegación en escritorio y `BottomNav` fijo de 4 pestañas en móvil (`Explorar`, `Mapa`, `Mi Agenda`, `Perfil`).
  * Componentes *Core*: `EventCard` (con fallback artístico por degradado de categoría + icono Lucide cuando falta la imagen o falla la carga, y redirección a `/login` guardando la ruta si el visitante pulsa favorito), `EventFilters` (búsqueda con debounce, provincia, chips de categoría, fechas y *Solo Gratis* sincronizados con la URL), `WeatherBadge` (previsión Open-Meteo + recomendación práctica) y `EventsMap` (Leaflet + OpenStreetMap con pines personalizados por color de categoría y popups).
  * Páginas implementadas: `HomePage` (layout híbrido con rejilla + sidebar en escritorio con minimapa y resumen de *Mi Agenda*), `MapPage` (mapa a pantalla completa con filtros y tarjeta inferior de vista previa), `EventDetailPage` (Open-Meteo, minimapa, botón *"Añadir a Mi Agenda"*, descarga `.ics`, *"Cómo llegar"* y *Web Share API*), `VenueDetailPage` (espacio cultural + valoración media + reseñas comunitarias con formulario 1–5 estrellas), `AgendaPage` (pestañas *Próximos*/*Pasados*, tira semanal y acciones rápidas), `ProfilePage`, `LoginPage` y `RegisterPage`.
  * Validación con `oxlint` (0 errores) y `vite build` de producción en verde.
* **Decisiones técnicas / Problemas resueltos:**
  * Se aplicó la identidad visual definitiva (índigo `#2E1065` / `#8B5CF6`, ocre `#D97706` / `#F59E0B`, esmeralda `#0D9488` / `#14B8A6`, fondo crema `#FAF9F6` / azul pizarra `#0F172A`) sobre la estructura UX híbrida de los mockups.
  * Los filtros de `HomePage` y `MapPage` se sincronizan con `URLSearchParams` para conservar la búsqueda al navegar a un evento y volver atrás.
* **Próximo paso (Fase 4):**
  * Implementar las funcionalidades avanzadas restantes: geolocalización *"Cerca de mí"* (`useGeolocation` + radio de distancia en Explorador y Mapa), generador de *"Cartel / Resumen del finde"* 9:16 con `html-to-image`, panel de *"Transparencia / Datos en vivo"* con gráficos `Recharts` y panel de Administración (`AdminPage` con sync manual, CRUD de eventos propios y moderación de reseñas).

---

## Plantilla para Nuevas Entradas

Copia y pega este bloque al finalizar cada fase:

```markdown
### [AAAA-MM-DD] — Fase X: Nombre de la fase
* **Estado:** ✅ Completada | 🚧 En progreso
* **Resumen de lo realizado:**
  * 
  * 
* **Decisiones técnicas / Problemas resueltos:**
  * 
* **Próximo paso:**
  * 
```