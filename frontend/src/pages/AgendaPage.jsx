import {
  Calendar,
  CalendarHeart,
  CalendarPlus,
  Compass,
  MapPin,
  Navigation,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { plancylApi } from '../api/plancylApi'
import CategoryIcon from '../components/ui/CategoryIcon'
import { useAuth } from '../context/AuthContext'
import {
  buildGoogleMapsUrl,
  formatEventDate,
  formatEventTime,
} from '../utils/formatters'

function buildWeekStrip() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(today)
    d.setDate(today.getDate() + idx)
    return {
      key: d.toISOString().slice(0, 10),
      dayNum: d.getDate(),
      weekday: new Intl.DateTimeFormat('es-ES', { weekday: 'narrow' }).format(d).toUpperCase(),
      isToday: idx === 0,
    }
  })
}

export default function AgendaPage() {
  const { toggleSaveEvent } = useAuth()
  const [tab, setTab] = useState('upcoming')
  const [agenda, setAgenda] = useState({ upcoming: [], past: [] })
  const [loading, setLoading] = useState(true)

  const loadAgenda = useCallback(async () => {
    setLoading(true)
    try {
      const data = await plancylApi.getAgenda()
      setAgenda({
        upcoming: data.upcoming || [],
        past: data.past || [],
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAgenda()
  }, [loadAgenda])

  const weekStrip = useMemo(() => buildWeekStrip(), [])
  const upcomingDayKeys = useMemo(
    () => new Set(agenda.upcoming.map((e) => (e.starts_at || '').slice(0, 10))),
    [agenda.upcoming]
  )

  const handleRemove = async (eventId) => {
    await toggleSaveEvent(eventId)
    setAgenda((prev) => ({
      upcoming: prev.upcoming.filter((e) => e.id !== eventId),
      past: prev.past.filter((e) => e.id !== eventId),
    }))
  }

  const currentList = tab === 'upcoming' ? agenda.upcoming : agenda.past
  const freeUpcomingCount = agenda.upcoming.filter((e) => e.is_free).length

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-indigo sm:text-3xl dark:text-white">
            Mi Agenda
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tus planes culturales guardados en Castilla y León.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200"
        >
          <Compass className="h-3.5 w-3.5 text-brand-indigo dark:text-brand-indigo-dark" />
          Explorar más planes
        </Link>
      </div>

      {/* Pestañas Próximos / Pasados */}
      <div className="mt-5 grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setTab('upcoming')}
          className={`rounded-xl py-2 text-sm font-bold transition ${
            tab === 'upcoming'
              ? 'bg-white text-brand-indigo shadow-xs dark:bg-surface-dark-card dark:text-brand-indigo-dark'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Próximos ({agenda.upcoming.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('past')}
          className={`rounded-xl py-2 text-sm font-bold transition ${
            tab === 'past'
              ? 'bg-white text-brand-indigo shadow-xs dark:bg-surface-dark-card dark:text-brand-indigo-dark'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Pasados ({agenda.past.length})
        </button>
      </div>

      {/* Tira semanal de próximos 7 días */}
      {tab === 'upcoming' && (
        <div className="mt-4 grid grid-cols-7 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-surface-dark-card">
          {weekStrip.map((day) => {
            const hasPlan = upcomingDayKeys.has(day.key)
            return (
              <div
                key={day.key}
                className={`flex flex-col items-center rounded-xl py-2 ${
                  day.isToday
                    ? 'bg-brand-indigo text-white dark:bg-brand-indigo-dark dark:text-slate-950'
                    : 'bg-surface-cream text-slate-700 dark:bg-surface-dark dark:text-slate-300'
                }`}
              >
                <span className="text-[10px] font-semibold opacity-75">{day.weekday}</span>
                <span className="mt-0.5 font-display text-sm font-extrabold">{day.dayNum}</span>
                <span
                  className={`mt-1 h-1.5 w-1.5 rounded-full ${
                    hasPlan
                      ? day.isToday
                        ? 'bg-brand-ocre-dark dark:bg-slate-950'
                        : 'bg-brand-ocre dark:bg-brand-ocre-dark'
                      : 'bg-transparent'
                  }`}
                />
              </div>
            )
          })}
        </div>
      )}

      {/* Listado */}
      <div className="mt-5 space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-surface-dark-card"
            />
          ))
        ) : currentList.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:bg-surface-dark-card">
            <CalendarHeart className="mx-auto h-10 w-10 text-brand-ocre dark:text-brand-ocre-dark" />
            <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              {tab === 'upcoming'
                ? 'Todavía no tienes planes guardados'
                : 'No tienes eventos pasados en tu historial'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Guarda conciertos, teatro o exposiciones desde el explorador para organizar tu agenda.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-full bg-brand-indigo px-5 py-2.5 text-sm font-bold text-white dark:bg-brand-indigo-dark dark:text-slate-950"
            >
              Descubrir eventos
            </Link>
          </div>
        ) : (
          currentList.map((event) => {
            const primaryCat = event.primary_category || event.categories?.[0]
            const mapsUrl = buildGoogleMapsUrl(event.venue)
            const time = formatEventTime(event.starts_at)

            return (
              <article
                key={event.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-surface-dark-card"
              >
                {/* Miniatura o icono */}
                <Link
                  to={`/eventos/${event.id}`}
                  className="flex h-20 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl sm:w-24"
                  style={{
                    background: `linear-gradient(135deg, ${primaryCat?.color_hex || '#2E1065'} 0%, #2E1065 100%)`,
                  }}
                >
                  {event.image_url ? (
                    <img
                      src={event.image_url}
                      alt={event.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  ) : (
                    <CategoryIcon name={primaryCat?.icon} className="h-7 w-7 text-white" />
                  )}
                </Link>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-brand-ocre uppercase dark:text-brand-ocre-dark">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatEventDate(event.starts_at)}
                      {time ? ` · ${time}h` : ''}
                    </span>
                    {event.is_free && (
                      <span className="rounded-full bg-brand-emerald/15 px-2 py-0.5 text-[10px] text-brand-emerald uppercase dark:text-brand-emerald-dark">
                        Gratis
                      </span>
                    )}
                    {primaryCat && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] text-white"
                        style={{ backgroundColor: primaryCat.color_hex }}
                      >
                        {primaryCat.name}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/eventos/${event.id}`}
                    className="mt-1 block truncate font-display text-base font-bold text-slate-900 hover:text-brand-indigo dark:text-white dark:hover:text-brand-indigo-dark"
                  >
                    {event.title}
                  </Link>

                  {event.venue && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {event.venue.name}
                        {event.venue.city ? `, ${event.venue.city}` : ''}
                      </span>
                    </p>
                  )}
                </div>

                {/* Acciones rápidas */}
                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-1.5">
                    <a
                      href={plancylApi.getEventIcsUrl(event.id)}
                      title="Descargar archivo .ics"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-emerald hover:text-brand-emerald dark:border-slate-700 dark:text-slate-200"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      .ics
                    </a>
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Cómo llegar en Google Maps"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-indigo hover:text-brand-indigo dark:border-slate-700 dark:text-slate-200"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Ruta
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemove(event.id)}
                      title="Quitar de Mi Agenda"
                      aria-label="Quitar de Mi Agenda"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-1.5 text-slate-400 transition hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:hover:border-red-500/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>

      {/* Barra resumen inferior */}
      {tab === 'upcoming' && agenda.upcoming.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-indigo/5 px-4 py-3 text-xs font-semibold text-brand-indigo dark:bg-brand-indigo-dark/10 dark:text-brand-indigo-dark">
          <span>
            {agenda.upcoming.length} {agenda.upcoming.length === 1 ? 'plan próximo' : 'planes próximos'} ·{' '}
            {freeUpcomingCount} gratis
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Exporta cualquiera a Google o Apple Calendar con el botón .ics
          </span>
        </div>
      )}
    </div>
  )
}
