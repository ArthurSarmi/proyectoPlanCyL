import { Calendar, Heart, MapPin, Navigation } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatEventDate, formatEventTime, isToday } from '../../utils/formatters'
import CategoryIcon from '../ui/CategoryIcon'

export default function EventCard({ event, onToggleChange }) {
  const { isAuthenticated, isEventSaved, toggleSaveEvent } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [imgFailed, setImgFailed] = useState(false)
  const [saving, setSaving] = useState(false)

  const primaryCat = event.primary_category || event.categories?.[0] || null
  const accentColor = primaryCat?.color_hex || '#2E1065'
  const saved = isEventSaved(event.id) || Boolean(event.is_saved && !isAuthenticated)
  const showImage = Boolean(event.image_url) && !imgFailed

  const eventToday = isToday(event.starts_at)
  const dateLabel = eventToday ? 'HOY' : formatEventDate(event.starts_at)
  const timeLabel = formatEventTime(event.starts_at)

  const handleToggleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          message: 'Inicia sesión para guardar eventos en Mi Agenda.',
        },
      })
      return
    }

    if (saving) return
    setSaving(true)
    try {
      const nextSaved = await toggleSaveEvent(event.id)
      onToggleChange?.(event.id, nextSaved)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-brand-indigo/30 hover:shadow-md dark:border-slate-800 dark:bg-surface-dark-card dark:hover:border-brand-indigo-dark/40">
      <Link to={`/eventos/${event.id}`} className="flex flex-1 flex-col">
        {/* Cabecera visual: imagen real o degradado artístico de la categoría */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          {showImage ? (
            <img
              src={event.image_url}
              alt={event.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center p-6 text-white"
              style={{
                background: `linear-gradient(135deg, ${accentColor} 0%, #2E1065 100%)`,
              }}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs ring-1 ring-white/25">
                <CategoryIcon name={primaryCat?.icon} className="h-9 w-9 text-white" />
              </div>
              <span className="mt-2.5 text-xs font-semibold tracking-wider text-white/85 uppercase">
                {primaryCat?.name || 'Agenda Cultural'}
              </span>
            </div>
          )}

          {/* Gradiente sutil superior para legibilidad de badges */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent" />

          {/* Badge categoría principal */}
          {primaryCat && (
            <span
              className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              <CategoryIcon name={primaryCat.icon} className="h-3 w-3" />
              {primaryCat.name}
            </span>
          )}

          {/* Botón favorito */}
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={saving}
            aria-label={saved ? 'Quitar de Mi Agenda' : 'Guardar en Mi Agenda'}
            className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur-xs transition ${
              saved
                ? 'bg-brand-ocre text-white dark:bg-brand-ocre-dark dark:text-slate-950'
                : 'bg-white/90 text-slate-700 hover:bg-white hover:text-brand-ocre dark:bg-slate-900/80 dark:text-slate-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Cuerpo de la tarjeta */}
        <div className="flex flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span
              className={`inline-flex items-center gap-1 uppercase ${
                eventToday
                  ? 'text-brand-ocre dark:text-brand-ocre-dark'
                  : 'text-brand-indigo dark:text-brand-indigo-dark'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
              {timeLabel ? ` · ${timeLabel}h` : ''}
            </span>

            {event.distance_km != null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-indigo/10 px-2 py-0.5 text-[11px] text-brand-indigo dark:bg-brand-indigo-dark/15 dark:text-brand-indigo-dark">
                <Navigation className="h-3 w-3" />
                {event.distance_km} km
              </span>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-2 font-display text-base font-bold leading-snug text-slate-900 transition group-hover:text-brand-indigo dark:text-white dark:group-hover:text-brand-indigo-dark">
            {event.title}
          </h3>

          {event.venue && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="line-clamp-1">
                {event.venue.name}
                {event.venue.city ? `, ${event.venue.city}` : ''}
              </span>
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {event.venue?.province || 'Castilla y León'}
            </span>

            {event.is_free ? (
              <span className="rounded-full bg-brand-emerald/12 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-brand-emerald uppercase dark:bg-brand-emerald-dark/15 dark:text-brand-emerald-dark">
                Gratis
              </span>
            ) : event.price_info ? (
              <span className="max-w-32 truncate rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {event.price_info}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  )
}
