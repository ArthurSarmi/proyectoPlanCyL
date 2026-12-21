import { Calendar, Compass, MapPin, Moon, Sun } from 'lucide-react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'

function ShellHome() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-surface-cream text-slate-900 transition-colors dark:bg-surface-dark dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-surface-dark-card/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/logo-plancyl.svg" alt="PlanCyL" className="h-10 w-10" />
            <div>
              <div className="font-display text-xl font-extrabold tracking-tight">
                <span className="text-brand-indigo dark:text-brand-indigo-dark">Plan</span>
                <span className="text-brand-ocre dark:text-brand-ocre-dark">CyL</span>
              </div>
              <p className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                Agenda Cultural de Castilla y León
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface-cream px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark dark:text-slate-200"
            aria-label="Cambiar tema claro u oscuro"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-brand-ocre-dark" /> : <Moon className="h-4 w-4 text-brand-indigo" />}
            <span>{theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-surface-dark-card">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald/10 px-3 py-1 text-xs font-semibold text-brand-emerald dark:bg-brand-emerald-dark/15 dark:text-brand-emerald-dark">
            <Compass className="h-3.5 w-3.5" />
            Fase 1 — Entorno inicializado
          </span>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-brand-indigo sm:text-4xl dark:text-white">
            Descubre la cultura en Castilla y León
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Base del frontend lista con React, Vite, Tailwind CSS, sistema de diseño PlanCyL, tema claro/oscuro y cliente API conectado a Laravel.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-surface-cream-alt p-4 dark:bg-surface-dark">
              <MapPin className="h-5 w-5 text-brand-indigo dark:text-brand-indigo-dark" />
              <h2 className="mt-2 text-sm font-bold">Mapa interactivo</h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Leaflet + OpenStreetMap sin costes de licencias.
              </p>
            </div>
            <div className="rounded-2xl bg-surface-cream-alt p-4 dark:bg-surface-dark">
              <Calendar className="h-5 w-5 text-brand-ocre dark:text-brand-ocre-dark" />
              <h2 className="mt-2 text-sm font-bold">Mi Agenda y .ics</h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Guarda planes, exporta a calendario y genera tu cartel 9:16.
              </p>
            </div>
            <div className="rounded-2xl bg-surface-cream-alt p-4 dark:bg-surface-dark">
              <Sun className="h-5 w-5 text-brand-emerald dark:text-brand-emerald-dark" />
              <h2 className="mt-2 text-sm font-bold">Previsión Open-Meteo</h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Tiempo cruzado por coordenadas y fecha del evento.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="*" element={<ShellHome />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
