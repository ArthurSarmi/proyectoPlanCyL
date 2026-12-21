import { CalendarHeart, ChevronLeft, ChevronRight, Map, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { plancylApi } from '../api/plancylApi'
import EventCard from '../components/events/EventCard'
import EventFilters from '../components/events/EventFilters'
import EventsMap from '../components/map/EventsMap'
import { useAuth } from '../context/AuthContext'
import { CYL_DEFAULT_CENTER, PROVINCE_CENTERS, formatEventDate } from '../utils/formatters'

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [categories, setCategories] = useState([])
  const [events, setEvents] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [agendaPreview, setAgendaPreview] = useState([])

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      province: searchParams.get('province') || '',
      category: searchParams.get('category') || '',
      date: searchParams.get('date') || 'upcoming',
      free: searchParams.get('free') === '1',
      page: Math.max(1, Number(searchParams.get('page') || 1)),
    }),
    [searchParams]
  )

  const [debouncedSearch, setDebouncedSearch] = useState(filters.search)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 280)
    return () => clearTimeout(timer)
  }, [filters.search])

  useEffect(() => {
    plancylApi
      .getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setAgendaPreview([])
      return
    }
    plancylApi
      .getAgenda()
      .then((data) => setAgendaPreview((data.upcoming || []).slice(0, 3)))
      .catch(() => {})
  }, [isAuthenticated])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    const params = {
      per_page: 12,
      page: filters.page,
      date: filters.date || 'upcoming',
    }
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    if (filters.province) params.province = filters.province
    if (filters.category) params.category = filters.category
    if (filters.free) params.free = 1

    plancylApi
      .getEvents(params)
      .then((res) => {
        if (!cancelled) {
          setEvents(res.data || [])
          setMeta(res.meta || { current_page: 1, last_page: 1, total: res.data?.length || 0 })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('No se pudieron cargar los eventos. Comprueba que el servidor backend está activo.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [debouncedSearch, filters.province, filters.category, filters.date, filters.free, filters.page])

  const updateFilters = (patch) => {
    const next = { ...filters, ...patch }
    const params = new URLSearchParams()
    if (next.search) params.set('search', next.search)
    if (next.province) params.set('province', next.province)
    if (next.category) params.set('category', next.category)
    if (next.date && next.date !== 'upcoming') params.set('date', next.date)
    if (next.free) params.set('free', '1')
    if (next.page && next.page > 1) params.set('page', String(next.page))
    setSearchParams(params, { replace: true })
  }

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const mapCenter = filters.province
    ? PROVINCE_CENTERS[filters.province] || CYL_DEFAULT_CENTER
    : CYL_DEFAULT_CENTER

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Cabecera hero */}
      <section className="mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-indigo sm:text-3xl dark:text-white">
              Descubre la cultura en{' '}
              <span className="text-brand-ocre dark:text-brand-ocre-dark">
                {filters.province || 'Castilla y León'}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Agenda cultural en vivo con datos abiertos oficiales y previsión meteorológica.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="rounded-full bg-white px-3 py-1.5 shadow-xs ring-1 ring-slate-200/80 dark:bg-surface-dark-card dark:ring-slate-800">
              {loading ? 'Buscando...' : `${meta.total} eventos encontrados`}
            </span>
          </div>
        </div>

        <div className="mt-5">
          <EventFilters
            filters={filters}
            categories={categories}
            onChange={updateFilters}
            onReset={resetFilters}
          />
        </div>
      </section>

      {/* Layout híbrido: Rejilla principal (izq) + Sidebar en escritorio (der) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-surface-dark-card"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:bg-surface-dark-card">
              <Sparkles className="mx-auto h-10 w-10 text-brand-ocre dark:text-brand-ocre-dark" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                No hay eventos con esos filtros
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Prueba cambiando de provincia, categoría o ampliando las fechas.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-full bg-brand-indigo px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-indigo/90 dark:bg-brand-indigo-dark dark:text-slate-950"
              >
                Ver todos los eventos
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>

              {/* Paginación */}
              {meta.last_page > 1 && (
                <nav
                  className="mt-8 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-surface-dark-card"
                  aria-label="Paginación de eventos"
                >
                  <button
                    type="button"
                    disabled={meta.current_page <= 1}
                    onClick={() => updateFilters({ page: meta.current_page - 1 })}
                    className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </button>

                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Página {meta.current_page} de {meta.last_page}
                  </span>

                  <button
                    type="button"
                    disabled={meta.current_page >= meta.last_page}
                    onClick={() => updateFilters({ page: meta.current_page + 1 })}
                    className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Siguiente
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>

        {/* Sidebar escritorio (minimapa + resumen Mi Agenda) */}
        <aside className="hidden space-y-5 lg:col-span-4 lg:block">
          <div className="sticky top-20 space-y-5">
            {/* Widget Mapa en directo */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-surface-dark-card">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                  <Map className="h-4 w-4 text-brand-ocre dark:text-brand-ocre-dark" />
                  Mapa de eventos en directo
                </h2>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {events.filter((e) => e.venue?.latitude != null).length} pines
                </span>
              </div>

              <EventsMap
                events={events}
                center={mapCenter}
                zoom={filters.province ? 11 : 7}
                heightClass="h-60"
                interactive={false}
              />

              <Link
                to={`/mapa${filters.province ? `?province=${encodeURIComponent(filters.province)}` : ''}`}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-indigo/90 dark:bg-brand-indigo-dark dark:text-slate-950"
              >
                <Map className="h-4 w-4" />
                Ver mapa a pantalla completa
              </Link>
            </div>

            {/* Widget Mi Agenda */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-surface-dark-card">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                  <CalendarHeart className="h-4 w-4 text-brand-indigo dark:text-brand-indigo-dark" />
                  Mi Agenda próxima
                </h2>
                {isAuthenticated && (
                  <Link
                    to="/mi-agenda"
                    className="text-xs font-semibold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
                  >
                    Ver todo
                  </Link>
                )}
              </div>

              {!isAuthenticated ? (
                <div className="mt-3 rounded-xl bg-surface-cream p-3.5 text-xs text-slate-600 dark:bg-surface-dark dark:text-slate-300">
                  <p>
                    Inicia sesión para guardar planes culturales, exportarlos a tu calendario y
                    valorar espacios.
                  </p>
                  <Link
                    to="/login"
                    className="mt-3 inline-flex rounded-lg bg-brand-ocre px-3 py-1.5 font-semibold text-white transition hover:bg-brand-ocre/90 dark:bg-brand-ocre-dark dark:text-slate-950"
                  >
                    Iniciar sesión
                  </Link>
                </div>
              ) : agendaPreview.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Hola {user?.name?.split(' ')[0]}, aún no tienes planes guardados. Pulsa el corazón
                  en cualquier evento para añadirlo aquí.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {agendaPreview.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/eventos/${item.id}`}
                        className="block rounded-xl bg-surface-cream p-3 transition hover:ring-1 hover:ring-brand-indigo/30 dark:bg-surface-dark"
                      >
                        <p className="text-[11px] font-bold text-brand-ocre uppercase dark:text-brand-ocre-dark">
                          {formatEventDate(item.starts_at)}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        {item.venue && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {item.venue.name}
                          </p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
