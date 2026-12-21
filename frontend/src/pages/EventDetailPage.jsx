import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Share2,
  Star,
  Ticket,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { plancylApi } from '../api/plancylApi'
import WeatherBadge from '../components/events/WeatherBadge'
import EventsMap from '../components/map/EventsMap'
import CategoryIcon from '../components/ui/CategoryIcon'
import { useAuth } from '../context/AuthContext'
import {
  buildGoogleMapsUrl,
  formatEventDateLong,
  formatEventTime,
} from '../utils/formatters'

export default function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isEventSaved, toggleSaveEvent } = useAuth()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imgFailed, setImgFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [shareFeedback, setShareFeedback] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    setImgFailed(false)

    plancylApi
      .getEvent(id)
      .then((data) => {
        if (!cancelled) setEvent(data)
      })
      .catch(() => {
        if (!cancelled) setError('No se ha encontrado el evento solicitado.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          {error || 'Evento no encontrado.'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-indigo px-5 py-2 text-sm font-semibold text-white dark:bg-brand-indigo-dark dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al explorador
        </Link>
      </div>
    )
  }

  const primaryCat = event.primary_category || event.categories?.[0] || null
  const accentColor = primaryCat?.color_hex || '#2E1065'
  const showImage = Boolean(event.image_url) && !imgFailed
  const saved = isEventSaved(event.id)
  const mapsUrl = buildGoogleMapsUrl(event.venue)
  const startTime = formatEventTime(event.starts_at)
  const endTime = formatEventTime(event.ends_at)

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          message: 'Inicia sesión para añadir este evento a Mi Agenda.',
        },
      })
      return
    }
    if (saving) return
    setSaving(true)
    try {
      await toggleSaveEvent(event.id)
    } finally {
      setSaving(false)
    }
  }

  const handleShare = async () => {
    const shareData = {
      title: `${event.title} · PlanCyL`,
      text: `${event.title}${event.venue ? ` en ${event.venue.name}` : ''}`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareFeedback('Enlace copiado')
        setTimeout(() => setShareFeedback(''), 2500)
      }
    } catch {
      // Usuario canceló compartir
    }
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Navegación superior */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>

        <div className="flex items-center gap-2">
          {shareFeedback && (
            <span className="rounded-full bg-brand-emerald/15 px-3 py-1 text-xs font-semibold text-brand-emerald dark:text-brand-emerald-dark">
              {shareFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200"
            aria-label="Compartir evento"
            title="Compartir"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleSave}
            disabled={saving}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              saved
                ? 'border-brand-ocre bg-brand-ocre text-white dark:border-brand-ocre-dark dark:bg-brand-ocre-dark dark:text-slate-950'
                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-ocre dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200'
            }`}
            aria-label={saved ? 'Quitar de Mi Agenda' : 'Guardar en Mi Agenda'}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tarjeta principal */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-surface-dark-card">
        {/* Hero */}
        <div className="relative aspect-[16/9] max-h-96 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          {showImage ? (
            <img
              src={event.image_url}
              alt={event.title}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center p-8 text-white"
              style={{
                background: `linear-gradient(135deg, ${accentColor} 0%, #2E1065 100%)`,
              }}
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/25">
                <CategoryIcon name={primaryCat?.icon} className="h-11 w-11 text-white" />
              </div>
              <span className="mt-3 text-sm font-bold tracking-wider uppercase">
                {primaryCat?.name || 'Agenda Cultural de Castilla y León'}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Categorías + Precio */}
          <div className="flex flex-wrap items-center gap-2">
            {(event.categories || []).map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: cat.color_hex }}
              >
                <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
                {cat.name}
              </span>
            ))}

            {event.is_free ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-emerald/15 px-3 py-1 text-xs font-bold text-brand-emerald uppercase dark:bg-brand-emerald-dark/20 dark:text-brand-emerald-dark">
                <Ticket className="h-3.5 w-3.5" />
                Gratis
              </span>
            ) : event.price_info ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Ticket className="h-3.5 w-3.5" />
                {event.price_info}
              </span>
            ) : null}
          </div>

          {/* Título */}
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {event.title}
          </h1>

          {/* Fecha y ubicación */}
          <div className="grid gap-3 rounded-2xl bg-surface-cream p-4 sm:grid-cols-2 dark:bg-surface-dark">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-indigo/10 text-brand-indigo dark:bg-brand-indigo-dark/20 dark:text-brand-indigo-dark">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                  Fecha y horario
                </p>
                <p className="mt-0.5 text-sm font-bold capitalize text-slate-900 dark:text-white">
                  {formatEventDateLong(event.starts_at)}
                </p>
                {startTime && (
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {startTime}h{endTime ? ` – ${endTime}h` : ''}
                  </p>
                )}
              </div>
            </div>

            {event.venue && (
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-ocre/10 text-brand-ocre dark:bg-brand-ocre-dark/20 dark:text-brand-ocre-dark">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                    Espacio cultural
                  </p>
                  <Link
                    to={`/espacios/${event.venue.id}`}
                    className="mt-0.5 block text-sm font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
                  >
                    {event.venue.name}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {[event.venue.address, event.venue.city, event.venue.province]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  {event.venue.average_rating != null && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-ocre dark:text-brand-ocre-dark">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {event.venue.average_rating} ({event.venue.reviews_count} reseñas)
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Previsión meteorológica Open-Meteo */}
          <WeatherBadge weather={event.weather} />

          {/* Descripción */}
          {event.description && (
            <section>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Sobre este evento
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {event.description}
              </p>
            </section>
          )}

          {/* Mapa del espacio */}
          {event.venue?.latitude != null && event.venue?.longitude != null && (
            <section>
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Ubicación
                </h2>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Cómo llegar en Google Maps
                  </a>
                )}
              </div>
              <EventsMap
                events={[event]}
                center={[event.venue.latitude, event.venue.longitude]}
                zoom={15}
                heightClass="h-56"
                selectedEventId={event.id}
              />
            </section>
          )}

          {/* Barra de acciones principales */}
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={handleToggleSave}
              disabled={saving}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition sm:flex-none ${
                saved
                  ? 'bg-brand-ocre text-white hover:bg-brand-ocre/90 dark:bg-brand-ocre-dark dark:text-slate-950'
                  : 'bg-brand-indigo text-white hover:bg-brand-indigo/90 dark:bg-brand-indigo-dark dark:text-slate-950'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Guardado en Mi Agenda' : 'Añadir a Mi Agenda'}
            </button>

            <a
              href={plancylApi.getEventIcsUrl(event.id)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark dark:text-slate-100"
            >
              <CalendarPlus className="h-4 w-4 text-brand-emerald dark:text-brand-emerald-dark" />
              Añadir a calendario (.ics)
            </a>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark dark:text-slate-100"
              >
                <Navigation className="h-4 w-4 text-brand-ocre dark:text-brand-ocre-dark" />
                Cómo llegar
              </a>
            )}

            {event.source_url && (
              <a
                href={event.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-indigo dark:text-slate-400 dark:hover:text-brand-indigo-dark"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Fuente oficial JCyL
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
