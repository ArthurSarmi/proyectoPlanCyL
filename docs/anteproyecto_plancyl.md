# Anteproyecto: PlanCyL — Agenda Cultural Inteligente de Castilla y León

## 1. Identificación y Resumen Ejecutivo

* **Título del proyecto:** PlanCyL — Agenda Cultural Inteligente de Castilla y León.
* **Tipo de aplicación:** Aplicación web *full-stack* con enfoque *mobile-first*, basada en la reutilización de Datos Abiertos.
* **Finalidad:** Ofrecer a la ciudadanía una alternativa moderna, rápida, visual y geolocalizada para descubrir la oferta cultural real de Castilla y León, superando las limitaciones de usabilidad de los portales institucionales tradicionales. La plataforma centraliza eventos reales, cruza la información con la previsión meteorológica en tiempo real y permite a cada usuario organizar su propia agenda cultural.

## 2. Objetivos del Proyecto

* **Objetivo principal:** Desarrollar una aplicación web completa que consuma, normalice y visualice datos públicos de la agenda cultural de la Junta de Castilla y León mediante una arquitectura desacoplada (API REST en Laravel + frontend en React).
* **Objetivos específicos:**
  * Integrar un mapa interactivo con geolocalización del usuario (*"Cerca de mí"*) sin costes de licencias propietarias.
  * Cruzar las coordenadas y fechas de los eventos con previsiones meteorológicas para aportar recomendaciones prácticas.
  * Fomentar la interacción y utilidad mediante autenticación de usuarios, gestión de favoritos, exportación a calendarios estándar (`.ics`), reseñas de espacios culturales y generación de carteles compartibles.
  * Aplicar un diseño *responsive*, *mobile-first* y accesible con modo claro/oscuro automático.
  * Diseñar el consumo de datos externos mediante un patrón adaptador (*Adapter Pattern*) que facilite la escalabilidad futura a otras comunidades autónomas.

## 3. Alcance Funcional (Módulos de la Aplicación)

### 3.1 Funcionalidades principales (*Core*)

* **Explorador de eventos con filtros combinados:** Búsqueda por texto, provincia, categoría, fecha (*Hoy*, *Este finde*) y gratuidad.
* **Mapa interactivo (`Leaflet` + OpenStreetMap):** Pines diferenciados por color según categoría cultural y vista detallada de cada evento.
* **Previsión meteorológica integrada (`Open-Meteo`):** Temperatura, estado del cielo e indicador práctico (ej. *"Ideal al aire libre"* o *"Previsión de lluvia"*) vinculado a la ubicación y fecha del evento.
* **Autenticación y *Mi Agenda*:**
  * **Acceso público:** Cualquier visitante puede explorar eventos, usar filtros, consultar el mapa y ver el tiempo sin iniciar sesión.
  * **Acceso privado (Login / Registro):** Gestionado mediante **Laravel Sanctum** y roles en MySQL (`user` / `admin`). Permite guardar eventos en *Mi Agenda* (próximos y pasados), publicar reseñas y acceder al panel de administración según el rol.

### 3.2 Funcionalidades avanzadas incluidas

* **Exportación a Google Calendar / Apple Calendar:** Generación y descarga directa de archivos estándar `.ics`.
* **Botón *"Cómo llegar"* y compartir:** Enlace directo a Google Maps con las coordenadas del evento (sin uso de APIs de pago) y uso de la *Web Share API* nativa del móvil.
* **Geolocalización *"Cerca de mí"*:** Detección de la ubicación del usuario y cálculo de distancia para priorizar los eventos más cercanos.
* **Valoraciones y comentarios de espacios culturales:** Sistema comunitario de reseñas (1 a 5 estrellas y texto) asociado a teatros, museos y plazas.
* **Generador de *"Cartel / Resumen del finde"*:** Exportación en el cliente de una imagen en formato *Story* (9:16) con los planes guardados del usuario, lista para compartir en redes sociales.
* **Panel de Administración sencillo (`rol admin`):** Vista protegida para consultar estadísticas básicas, moderar comentarios y forzar la sincronización de datos abiertos.
* **Panel de *"Transparencia / Datos en vivo"*:** Gráficos interactivos con la oferta cultural activa por provincia, fecha de última sincronización y enlace a la fuente oficial.
* **Modo claro/oscuro sincronizado con el sistema:** Detección automática de la preferencia del dispositivo (`prefers-color-scheme`) con selector manual persistido en `localStorage`.

## 4. Stack Tecnológico y Diseño

* **Frontend:** React + Vite, Tailwind CSS (*mobile-first*), Lucide React (iconos), Leaflet (mapas), Recharts (gráficos) y `html-to-image` (generador de carteles).
* **Backend:** PHP con **Laravel** (arquitectura de API REST desacoplada: rutas, migraciones, Eloquent ORM y Sanctum para autenticación mediante tokens).
* **Base de datos:** **MySQL**.
* **Fuentes de datos externas:**
  * API REST v2.1 del Portal de Datos Abiertos de la Junta de Castilla y León (`analisis.datosabiertos.jcyl.es`).
  * Open-Meteo API (previsión meteorológica cacheada en Laravel).
* **Identidad visual:**
  * **Paleta principal:** Morado/índigo profundo (`#2E1065` en claro / `#8B5CF6` en oscuro), ocre/ámbar dorado (`#D97706` / `#F59E0B`) y verde esmeralda (`#0D9488` / `#14B8A6`).
  * **Fondos y textos:** Crema suave (`#FAF9F6` / `#F8F7F4`) y blanco (`#FFFFFF`) en modo claro; azul pizarra (`#0F172A` y `#1E293B`) en modo oscuro.
  * **Tipografías:** *Plus Jakarta Sans / Outfit* (títulos y marca) e *Inter* (cuerpo e interfaz).
  * **Logotipo (Diseño definitivo):**
    * **Concepto modular (*"El telón y la torre"*):** Isotipo vectorial que representa un telón de teatro abierto enmarcando una torre característica de Castilla y León, coronada por una estrella. Este planteamiento conecta el ocio y las artes escénicas con el territorio, dejando la apertura central pensada de forma modular para poder sustituir la silueta interior si la plataforma se expande a otras comunidades autónomas en el futuro.
    * **Estilo y color:** Isotipo monocromo en índigo profundo (`#2E1065`) con técnica de espacio negativo (calado transparente que deja ver el fondo crema `#FAF9F6`) y la estrella superior igualmente en índigo.
    * **Tipografía de marca:** Estilo limpio, geométrico, moderno y de alta legibilidad, sin florituras ni ligaduras caligráficas complejas. La palabra *"Plan"* se presenta en índigo profundo (`#2E1065`) y *"CyL"* en ocre dorado (`#D97706`), aportando contraste, equilibrio y protagonismo al territorio.
    * **Subtexto (tagline):** *"AGENDA CULTURAL DE CASTILLA Y LEÓN"*.

## 5. Esquema de Base de Datos (MySQL)

El modelo relacional está diseñado para soportar la copia local sincronizada de eventos, la relación muchos a muchos con categorías (distinguiendo una principal para iconografía y color), las reseñas sobre espacios culturales y la auditoría de sincronizaciones:

* **`users`:** `id`, `name`, `email` (unique), `password`, `role` (`enum: user | admin`), `default_province` (nullable), `avatar_url` (nullable), `timestamps`.
* **`venues` (Espacios culturales):** `id`, `name`, `address` (nullable), `city`, `province` (index), `latitude` (`decimal(10,7)`, nullable), `longitude` (`decimal(10,7)`, nullable), `timestamps`.
* **`events` (Eventos culturales):** `id`, `venue_id` (FK nullable), `external_id` (unique, nullable), `is_custom` (`boolean`, default `false`), `title`, `description` (nullable), `image_url` (nullable), `source_url` (nullable), `starts_at` (`datetime`), `ends_at` (`datetime`, nullable), `price_info` (nullable), `is_free` (`boolean`, default `false`, index), `synced_at` (`datetime`, nullable), `timestamps`.
* **`categories`:** `id`, `name`, `slug` (unique), `color_hex`, `icon` (nullable), `timestamps`.
* **`category_event` (Pivote):** `event_id` (PK, FK), `category_id` (PK, FK), `is_primary` (`boolean`, default `false`).
* **`saved_events` (*Mi Agenda*):** `user_id` (PK, FK), `event_id` (PK, FK), `timestamps`.
* **`reviews` (Valoraciones de espacios):** `id`, `user_id` (FK), `venue_id` (FK), `rating` (`tinyint` 1–5), `comment` (nullable), `timestamps`. Restricción `UNIQUE(user_id, venue_id)`.
* **`sync_logs` (Panel de Transparencia):** `id`, `source`, `status` (`enum: success | error`), `records_fetched`, `records_created`, `records_updated`, `error_message` (nullable), `synced_at`.
* **Previsión meteorológica (`Open-Meteo`):** Sin persistencia en MySQL; se cachea en Laravel (p. ej. 3 horas por provincia/coordenadas mediante `Cache::remember`).

## 6. Vinculación con los Módulos del Ciclo (DAW)

| Módulo DAW | Cómo se aplica en PlanCyL | 
| ----- | ----- | 
| **DWES** *(Desarrollo Web en Entorno Servidor)* | Desarrollo de la API REST en Laravel, consumo y caché de APIs externas (JCyL y Open-Meteo), autenticación segura con Sanctum, control de roles (`user` / `admin`) y middlewares de autorización. | 
| **DWEC** *(Desarrollo Web en Entorno Cliente)* | Construcción de la SPA en React + Vite, gestión de estado y filtros, integración del mapa interactivo con Leaflet, uso de APIs del navegador (`Geolocation`, `Web Share`, `matchMedia`, `localStorage`), generación de archivos `.ics` e imágenes exportables (`html-to-image`). | 
| **DIW** *(Diseño de Interfaces Web)* | Diseño *mobile-first* y *responsive* con Tailwind CSS, sistema de diseño propio (tipografía, paleta accesible, iconografía), implementación de modo claro/oscuro automático, usabilidad e identidad visual propia. | 
| **BD** *(Bases de Datos)* | Diseño relacional en MySQL (tablas `users`, `venues`, `events`, `categories`, `category_event`, `saved_events`, `reviews`, `sync_logs`), creación y versionado mediante migraciones de Laravel, integridad referencial y optimización de consultas para caché y estadísticas. | 
| **DAW** *(Despliegue de Aplicaciones Web)* | Configuración de entorno de desarrollo y producción, gestión de variables de entorno (`.env`), configuración de CORS entre frontend y backend, control de versiones con Git/GitHub y despliegue final. | 
| **ED** *(Entornos de Desarrollo)* | Uso de Git con ramas organizadas por funcionalidad, documentación técnica del proyecto y pruebas de endpoints de la API (ej. Postman / Thunder Client). | 

## 7. Planificación Temporal (Hasta final de mayo)

* **Fase 1 — Análisis, diseño y entorno:** Configuración de repositorios (frontend y backend), creación de la base de datos MySQL, migraciones en Laravel y diseño del logotipo vectorial y prototipos base.
* **Fase 2 — Backend y Datos Abiertos:** Integración con la API de la JCyL (patrón adaptador + caché en MySQL), endpoints públicos de eventos/estadísticas, autenticación con Sanctum y CRUD de favoritos y reseñas.
* **Fase 3 — Frontend *Core*:** Maquetación *mobile-first* en React + Tailwind (modo claro/oscuro), explorador con filtros, mapa interactivo en Leaflet, integración de Open-Meteo y vistas de detalle y *Mi Agenda*.
* **Fase 4 — Funcionalidades avanzadas:** Implementación de *"Cerca de mí"*, exportación `.ics`, *"Cómo llegar"* / compartir, generador de cartel 9:16, panel de administración y gráficos de transparencia.
* **Fase 5 — Pruebas, despliegue y documentación:** Pruebas de usabilidad y rendimiento en móvil y escritorio, despliegue en servidor, redacción de la memoria final y preparación de la defensa.

## 8. Posibles Mejoras Futuras (Fuera del alcance inicial)

* Activación de nuevos adaptadores para otras comunidades autónomas (Madrid, Euskadi, etc.).
* Conversión completa a **PWA** (*Progressive Web App*) con acceso *offline* a *Mi Agenda*.
* Notificaciones por correo o sistema de alertas de búsquedas guardadas.