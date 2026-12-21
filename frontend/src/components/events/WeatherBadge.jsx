import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Snowflake,
  Sun,
} from 'lucide-react'

const WEATHER_ICONS = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  'cloud-fog': CloudFog,
  'cloud-drizzle': CloudDrizzle,
  'cloud-rain': CloudRain,
  snowflake: Snowflake,
  'cloud-lightning': CloudLightning,
}

export default function WeatherBadge({ weather }) {
  if (!weather) {
    return null
  }

  const WeatherIcon = WEATHER_ICONS[weather.icon] || CloudSun

  return (
    <div
      className={`rounded-2xl border p-4 ${
        weather.is_rainy
          ? 'border-sky-200 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/30'
          : 'border-brand-emerald/25 bg-brand-emerald/5 dark:border-brand-emerald-dark/30 dark:bg-brand-emerald-dark/10'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              weather.is_rainy
                ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                : 'bg-brand-ocre/15 text-brand-ocre dark:bg-brand-ocre-dark/20 dark:text-brand-ocre-dark'
            }`}
          >
            <WeatherIcon className="h-6 w-6" />
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Previsión Open-Meteo
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              {weather.temperature_max != null && (
                <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {Math.round(weather.temperature_max)}°C
                </span>
              )}
              {weather.temperature_min != null && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  mín. {Math.round(weather.temperature_min)}°C
                </span>
              )}
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                · {weather.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {weather.precipitation_probability != null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-900/70 dark:text-slate-200 dark:ring-slate-700">
              <Droplets className="h-3.5 w-3.5 text-sky-500" />
              {weather.precipitation_probability}% lluvia
            </span>
          )}
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              weather.is_rainy
                ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-brand-emerald text-white dark:bg-brand-emerald-dark dark:text-slate-950'
            }`}
          >
            {weather.recommendation}
          </span>
        </div>
      </div>
    </div>
  )
}
