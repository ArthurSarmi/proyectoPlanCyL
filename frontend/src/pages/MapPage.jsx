import { ArrowRight, Calendar, MapPin, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { plancylApi } from '../api/plancylApi'
import EventsMap from '../components/map/EventsMap'
import CategoryIcon from '../components/ui/CategoryIcon'
import {
  CYL_DEFAULT_CENTER,
  CYL_PROVINCES,
  PROVINCE_CENTERS,
  formatEventDate,
  formatEventTime,
} from '../utils/formatters'

export default function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState(null)

  const search = searchParams.get('search') || ''
  const province = searchParams.get('province') || ''
  const category = searchParams.get('category') || ''
  const free = searchParams.get('free') === '1'

  useEffect(() => {
    plancylApi.getCategories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    const params = { per_page: 100, date: 'upcoming' }
    if (search.trim()) params.search = search.trim()
    if (province) params.province = province
    if (category) params.category = category
    if (free) params.free = 1

    plancylApi
      .getEvents(params)
      .then((res) => {
        if (!cancelled) {
          const geo = (res.data || []).filter(
            (ev) => ev.venue?.latitude != null && ev.venue?.longitude != null
          )
          setEvents(geo)
          setSelectedEvent((prev) => (prev && geo.some((g) => g.id === prev.id) ? prev : geo[0] || null))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, province, category, free])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const center = province ? PROVINCE_CENTERS[province] || CYL_DEFAULT_CENTER : CYL_DEFAULT_CENTER

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
      {/* Barra de filtros compacta sobre el mapa */}
      <div className="mb-3 space-y-2.5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Buscar eventos en el mapa..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 shadow-xs focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark-card dark:text-white"
            />
          </div>

          <select
            value={province}
            onChange={(e) => updateParam('province', e.target.value)}
            aria-label="Provincia en mapa"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-xs dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-100"
          >
            <option value="">Toda Castilla y León</option>
            {CYL_PROVINCES.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => updateParam('free', free ? '' : '1')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              free
                ? 'bg-brand-emerald text-white dark:bg-brand-emerald-dark dark:text-slate-950'
                : 'border border-slate-200 bg-white text-brand-emerald dark:border-slate-700 dark:bg-surface-dark-card dark:text-brand-emerald-dark'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Solo Gratis
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              !category
                ? 'bg-brand-indigo text-white dark:bg-brand-indigo-dark dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-300'
            }`}
          >
            Todas ({events.length})
          </button>
          {categories.map((cat) => {
            const active = category === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', active ? '' : cat.slug)}
                style={active ? { backgroundColor: cat.color_hex } : undefined}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  active
                    ? 'text-white'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-300'
                }`}
              >
                <CategoryIcon name={cat.icon} className="h-3 w-3" />
                {cat.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Contenedor del mapa + tarjeta inferior del evento seleccionado */}
      <div className="relative">
        <EventsMap
          events={events}
          center={center}
          zoom={province ? 11 : 7}
          heightClass="h-[calc(100vh-17rem)] min-h-[420px]"
          selectedEventId={selectedEvent?.id}
          onSelectEvent={setSelectedEvent}
        />

        {loading && (
          <div className="pointer-events-none absolute top-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-brand-indigo shadow-md dark:bg-slate-900/95 dark:text-brand-indigo-dark">
            Cargando eventos geolocalizados...
          </div>
        )}

        {selectedEvent && (
          <div className="mt-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-surface-dark-card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedEvent.primary_category && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: selectedEvent.primary_category.color_hex }}
                    >
                      {selectedEvent.primary_category.name}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-indigo dark:text-brand-indigo-dark">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatEventDate(selectedEvent.starts_at)}
                    {formatEventTime(selectedEvent.starts_at)
                      ? ` · ${formatEventTime(selectedEvent.starts_at)}h`
                      : ''}
                  </span>
                  {selectedEvent.is_free && (
                    <span className="rounded-full bg-brand-emerald/15 px-2 py-0.5 text-[11px] font-bold text-brand-emerald dark:text-brand-emerald-dark">
                      GRATIS
                    </span>
                  )}
                </div>

                <h2 className="mt-1.5 truncate font-display text-base font-bold text-slate-900 dark:text-white">
                  {selectedEvent.title}
                </h2>
                {selectedEvent.venue && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {selectedEvent.venue.name}, {selectedEvent.venue.city}
                    </span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Cerrar vista previa"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {events.length} eventos en el mapa
              </span>
              <Link
                to={`/eventos/${selectedEvent.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
              >
                Ver detalles
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
