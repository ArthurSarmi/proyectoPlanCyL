import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { CYL_DEFAULT_CENTER, formatEventDate } from '../../utils/formatters'

function createCategoryPin(colorHex, isSelected = false) {
  const size = isSelected ? 34 : 26
  const border = isSelected ? '3px solid #D97706' : '2.5px solid #FFFFFF'

  return L.divIcon({
    className: 'plancyl-map-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px 9999px 9999px 0;
      transform:rotate(-45deg);
      background:${colorHex || '#2E1065'};
      border:${border};
      box-shadow:0 4px 10px rgba(15,23,42,0.35);
      display:flex;
      align-items:center;
      justify-content:center;
    "><span style="
      width:${Math.round(size * 0.34)}px;
      height:${Math.round(size * 0.34)}px;
      border-radius:9999px;
      background:#FFFFFF;
      transform:rotate(45deg);
    "></span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  })
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export default function EventsMap({
  events = [],
  center = CYL_DEFAULT_CENTER,
  zoom = 7,
  heightClass = 'h-80',
  selectedEventId = null,
  onSelectEvent = null,
  interactive = true,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerGroupRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: interactive,
      zoomControl: interactive,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    layerGroupRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      layerGroupRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layerGroup = layerGroupRef.current
    if (!map || !layerGroup) return

    layerGroup.clearLayers()

    const geoEvents = events.filter(
      (ev) => ev?.venue?.latitude != null && ev?.venue?.longitude != null
    )

    const bounds = []

    geoEvents.forEach((ev) => {
      const lat = Number(ev.venue.latitude)
      const lng = Number(ev.venue.longitude)
      if (Number.isNaN(lat) || Number.isNaN(lng)) return

      bounds.push([lat, lng])
      const primaryCat = ev.primary_category || ev.categories?.[0]
      const color = primaryCat?.color_hex || '#2E1065'
      const marker = L.marker([lat, lng], {
        icon: createCategoryPin(color, selectedEventId === ev.id),
      })

      if (onSelectEvent) {
        marker.on('click', () => onSelectEvent(ev))
      }

      const popupHtml = `
        <div style="min-width:190px;font-family:Inter,system-ui,sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${escapeHtml(color)};text-transform:uppercase;">
            ${escapeHtml(primaryCat?.name || 'Cultura')} · ${escapeHtml(formatEventDate(ev.starts_at))}
          </div>
          <div style="margin-top:4px;font-size:13px;font-weight:700;color:#0F172A;">
            ${escapeHtml(ev.title)}
          </div>
          <div style="margin-top:3px;font-size:12px;color:#475569;">
            ${escapeHtml(ev.venue.name)}${ev.venue.city ? `, ${escapeHtml(ev.venue.city)}` : ''}
          </div>
          <a href="/eventos/${ev.id}" style="display:inline-block;margin-top:8px;font-size:12px;font-weight:700;color:#2E1065;text-decoration:underline;">
            Ver detalles →
          </a>
        </div>
      `
      marker.bindPopup(popupHtml)
      marker.addTo(layerGroup)
    })

    if (bounds.length === 1) {
      map.setView(bounds[0], Math.max(zoom, 15))
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 13 })
    } else {
      map.setView(center, zoom)
    }
  }, [events, center, zoom, selectedEventId, onSelectEvent])

  return (
    <div
      ref={containerRef}
      className={`z-0 w-full overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 ${heightClass}`}
    />
  )
}
