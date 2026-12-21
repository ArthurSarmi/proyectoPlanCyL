# PlanCyL — Agenda Cultural Inteligente de Castilla y León

Aplicación web *full-stack* y *mobile-first* que reutiliza los Datos Abiertos de la Junta de Castilla y León y los cruza con previsiones meteorológicas de Open-Meteo, mapas interactivos (Leaflet) y gestión personal de agenda.

## Estructura del repositorio

```text
proyectoPlanCyL/
├── backend/              # API REST en Laravel + Sanctum + MySQL
├── frontend/             # SPA en React + Vite + Tailwind CSS
├── docs/                 # Anteproyecto, especificaciones técnicas, diario y mockups
└── docker-compose.yml    # Entorno completo para desarrollo con Docker
```

## Cómo arrancar en desarrollo

### Opción A: Laragon (Windows / Instituto)

1. Arranca **MySQL** desde Laragon y crea la base de datos `plancyl`.
2. **Backend:**
   ```powershell
   cd backend
   copy .env.example .env
   composer install
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve
   ```
3. **Frontend:**
   ```powershell
   cd frontend
   copy .env.example .env
   npm install
   npm run dev
   ```

### Opción B: Docker (Ordenador personal)

```bash
docker compose up --build
```

* Frontend: `http://localhost:5173`
* Backend API: `http://localhost:8000/api/v1`
* MySQL: `localhost:3306` (`plancyl` / `plancyl`)

> Nota: al usar Docker, para poblar los datos iniciales (categorías y usuario administrador) ejecuta:
> `docker compose exec backend php artisan db:seed`

## Documentación

* [Anteproyecto](docs/anteproyecto_plancyl.md)
* [Especificaciones técnicas](docs/especificaciones_tecnicas_plancyl.md)
* [Diario de desarrollo](docs/diario_plancyl.md)
