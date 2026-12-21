import { ArrowLeft, MapPin, Navigation, Star, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { plancylApi } from '../api/plancylApi'
import EventCard from '../components/events/EventCard'
import EventsMap from '../components/map/EventsMap'
import { useAuth } from '../context/AuthContext'
import { buildGoogleMapsUrl, extractApiError } from '../utils/formatters'

export default function VenueDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()

  const [venue, setVenue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formMsg, setFormMsg] = useState('')

  const loadVenue = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await plancylApi.getVenue(id)
      setVenue(data)
      if (user) {
        const myReview = (data.reviews || []).find((r) => r.user?.id === user.id)
        if (myReview) {
          setRating(myReview.rating)
          setComment(myReview.comment || '')
        }
      }
    } catch {
      setError('No se ha encontrado el espacio cultural.')
    } finally {
      setLoading(false)
    }
  }, [id, user])

  useEffect(() => {
    loadVenue()
  }, [loadVenue])

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }

    setSubmitting(true)
    setFormMsg('')
    try {
      await plancylApi.upsertReview(id, { rating, comment: comment.trim() || null })
      setFormMsg('¡Tu valoración se ha guardado correctamente!')
      await loadVenue()
    } catch (err) {
      setFormMsg(extractApiError(err, 'No se pudo guardar la reseña.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteReview = async (reviewId) => {
    try {
      await plancylApi.deleteReview(reviewId)
      setComment('')
      setRating(5)
      setFormMsg('Tu reseña ha sido eliminada.')
      await loadVenue()
    } catch (err) {
      setFormMsg(extractApiError(err, 'No se pudo eliminar la reseña.'))
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="h-44 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    )
  }

  if (error || !venue) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">{error}</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-indigo px-5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al explorador
        </Link>
      </div>
    )
  }

  const mapsUrl = buildGoogleMapsUrl(venue)
  const syntheticPinEvent =
    venue.latitude != null && venue.longitude != null
      ? [{ id: 0, title: venue.name, starts_at: null, venue }]
      : []

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      {/* Cabecera del espacio */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-surface-dark-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-indigo/10 px-3 py-1 text-xs font-bold text-brand-indigo dark:bg-brand-indigo-dark/15 dark:text-brand-indigo-dark">
              Espacio cultural · {venue.province}
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              {venue.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
              <MapPin className="h-4 w-4 text-brand-ocre dark:text-brand-ocre-dark" />
              {[venue.address, venue.city, venue.province].filter(Boolean).join(', ')}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-surface-cream px-4 py-2.5 dark:bg-surface-dark">
              <Star className="h-5 w-5 fill-brand-ocre text-brand-ocre dark:fill-brand-ocre-dark dark:text-brand-ocre-dark" />
              <div>
                <p className="font-display text-lg font-extrabold leading-none text-slate-900 dark:text-white">
                  {venue.average_rating != null ? venue.average_rating : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {venue.reviews_count || 0} reseñas
                </p>
              </div>
            </div>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
              >
                <Navigation className="h-3.5 w-3.5" />
                Abrir en Google Maps
              </a>
            )}
          </div>
        </div>

        {syntheticPinEvent.length > 0 && (
          <div className="mt-6">
            <EventsMap
              events={syntheticPinEvent}
              center={[venue.latitude, venue.longitude]}
              zoom={15}
              heightClass="h-52"
            />
          </div>
        )}
      </section>

      {/* Próximos eventos en este espacio */}
      {venue.upcoming_events?.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Próximos eventos aquí
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {venue.upcoming_events.map((ev) => (
              <EventCard key={ev.id} event={{ ...ev, venue }} />
            ))}
          </div>
        </section>
      )}

      {/* Valoraciones de la comunidad */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-surface-dark-card">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Valora este espacio
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Comparte tu experiencia sobre accesibilidad, acústica u organización (1 reseña editable
              por espacio).
            </p>

            {!isAuthenticated ? (
              <div className="mt-4 rounded-xl bg-surface-cream p-4 text-sm dark:bg-surface-dark">
                <p className="text-slate-600 dark:text-slate-300">
                  Inicia sesión para publicar tu valoración.
                </p>
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="mt-3 inline-flex rounded-full bg-brand-indigo px-4 py-2 text-xs font-bold text-white dark:bg-brand-indigo-dark dark:text-slate-950"
                >
                  Entrar para valorar
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Puntuación
                  </span>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="rounded-lg p-1 transition hover:scale-110"
                        aria-label={`${star} estrellas`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? 'fill-brand-ocre text-brand-ocre dark:fill-brand-ocre-dark dark:text-brand-ocre-dark'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Comentario (opcional)
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="¿Qué te pareció el espacio?"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream p-3 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
                  />
                </div>

                {formMsg && (
                  <p className="text-xs font-semibold text-brand-emerald dark:text-brand-emerald-dark">
                    {formMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-brand-indigo px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-indigo/90 disabled:opacity-50 dark:bg-brand-indigo-dark dark:text-slate-950"
                >
                  {submitting ? 'Guardando...' : 'Guardar valoración'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Reseñas de la comunidad ({venue.reviews?.length || 0})
          </h2>

          {!venue.reviews?.length ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-surface-dark-card dark:text-slate-400">
              Aún no hay reseñas para este espacio cultural. ¡Sé el primero en opinar!
            </div>
          ) : (
            venue.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-indigo/10 text-xs font-bold text-brand-indigo dark:bg-brand-indigo-dark/20 dark:text-brand-indigo-dark">
                      {rev.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {rev.user?.name || 'Usuario'}
                      </p>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? 'fill-brand-ocre text-brand-ocre dark:fill-brand-ocre-dark dark:text-brand-ocre-dark'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {user && rev.user?.id === user.id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      title="Eliminar mi reseña"
                      aria-label="Eliminar mi reseña"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {rev.comment && (
                  <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300">{rev.comment}</p>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
