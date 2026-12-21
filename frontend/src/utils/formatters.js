export const CYL_PROVINCES = [
  'Ávila',
  'Burgos',
  'León',
  'Palencia',
  'Salamanca',
  'Segovia',
  'Soria',
  'Valladolid',
  'Zamora',
]

export const PROVINCE_CENTERS = {
  Ávila: [40.6565, -4.6812],
  Burgos: [42.3439, -3.6969],
  León: [42.5987, -5.5671],
  Palencia: [42.0096, -4.5288],
  Salamanca: [40.9701, -5.6635],
  Segovia: [40.9429, -4.1088],
  Soria: [41.7665, -2.479],
  Valladolid: [41.6523, -4.7245],
  Zamora: [41.5035, -5.7468],
}

export const CYL_DEFAULT_CENTER = [41.6523, -4.7245]

export function formatEventDate(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatEventDateLong(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatEventTime(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  const hours = date.getHours()
  const minutes = date.getMinutes()
  if (hours === 0 && minutes === 0) {
    return ''
  }
  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function isToday(isoString) {
  if (!isoString) return false
  const date = new Date(isoString)
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

export function buildGoogleMapsUrl(venue) {
  if (!venue) return null
  if (venue.latitude != null && venue.longitude != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`
  }
  const query = [venue.name, venue.address, venue.city, venue.province].filter(Boolean).join(', ')
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null
}

export function extractApiError(error, fallback = 'Ha ocurrido un error inesperado.') {
  const data = error?.response?.data
  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0]
    if (firstKey && Array.isArray(data.errors[firstKey]) && data.errors[firstKey][0]) {
      return data.errors[firstKey][0]
    }
  }
  return data?.message || fallback
}
