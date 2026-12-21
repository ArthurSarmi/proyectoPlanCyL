import { MapPin, Search, Sparkles, X } from 'lucide-react'
import { CYL_PROVINCES } from '../../utils/formatters'
import CategoryIcon from '../ui/CategoryIcon'

const DATE_OPTIONS = [
  { value: 'upcoming', label: 'Próximos' },
  { value: 'today', label: 'Hoy' },
  { value: 'weekend', label: 'Este finde' },
  { value: 'week', label: '7 días' },
]

export default function EventFilters({
  filters,
  categories,
  onChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.province ||
      filters.category ||
      filters.free ||
      (filters.date && filters.date !== 'upcoming')
  )

  return (
    <div className="space-y-3">
      {/* Buscador + selector de provincia */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Buscar conciertos, teatro, exposiciones, talleres..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/15 focus:outline-none dark:border-slate-700 dark:bg-surface-dark-card dark:text-white dark:focus:border-brand-indigo-dark dark:focus:ring-brand-indigo-dark/20"
          />
        </div>

        <div className="relative sm:w-52">
          <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-ocre dark:text-brand-ocre-dark" />
          <select
            value={filters.province}
            onChange={(e) => onChange({ province: e.target.value, page: 1 })}
            aria-label="Filtrar por provincia"
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pr-8 pl-9 text-sm font-medium text-slate-800 shadow-xs focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/15 focus:outline-none dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-100"
          >
            <option value="">Toda Castilla y León</option>
            {CYL_PROVINCES.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chips de categorías (scroll horizontal en móvil) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onChange({ category: '', page: 1 })}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            !filters.category
              ? 'bg-brand-indigo text-white shadow-xs dark:bg-brand-indigo-dark dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-300'
          }`}
        >
          Todas
        </button>

        {categories.map((cat) => {
          const active = filters.category === cat.slug
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChange({ category: active ? '' : cat.slug, page: 1 })}
              style={active ? { backgroundColor: cat.color_hex } : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-300'
              }`}
            >
              <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
              {cat.name}
            </button>
          )
        })}
      </div>

      {/* Fecha + Solo Gratis + Limpiar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {DATE_OPTIONS.map((opt) => {
            const active = (filters.date || 'upcoming') === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ date: opt.value, page: 1 })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-brand-indigo/10 text-brand-indigo ring-1 ring-brand-indigo/30 dark:bg-brand-indigo-dark/20 dark:text-brand-indigo-dark dark:ring-brand-indigo-dark/40'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900 dark:bg-surface-dark-card dark:text-slate-300 dark:ring-slate-700'
                }`}
              >
                {opt.label}
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => onChange({ free: !filters.free, page: 1 })}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filters.free
                ? 'bg-brand-emerald text-white shadow-xs dark:bg-brand-emerald-dark dark:text-slate-950'
                : 'bg-white text-brand-emerald ring-1 ring-brand-emerald/35 hover:bg-brand-emerald/10 dark:bg-surface-dark-card dark:text-brand-emerald-dark dark:ring-brand-emerald-dark/40'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Solo Gratis
          </button>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-brand-ocre dark:text-slate-400 dark:hover:text-brand-ocre-dark"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  )
}
