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