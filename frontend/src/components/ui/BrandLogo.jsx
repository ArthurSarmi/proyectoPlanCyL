import { Link } from 'react-router-dom'

export default function BrandLogo({ compact = false, showTagline = true }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5 focus:outline-none">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-cream p-1 ring-1 ring-brand-indigo/10 transition group-hover:scale-105 dark:bg-white/95 dark:ring-white/10">
        <img src="/logo-plancyl.svg" alt="PlanCyL" className="h-8 w-8" />
      </div>
      <div className="leading-none">
        <div className="font-display text-xl font-extrabold tracking-tight">
          <span className="text-brand-indigo dark:text-brand-indigo-dark">Plan</span>
          <span className="text-brand-ocre dark:text-brand-ocre-dark">CyL</span>
        </div>
        {!compact && showTagline && (
          <p className="mt-0.5 hidden text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase sm:block dark:text-slate-400">
            Agenda Cultural de Castilla y León
          </p>
        )}
      </div>
    </Link>
  )
}
