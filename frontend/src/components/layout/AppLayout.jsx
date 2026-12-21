import { CalendarHeart, Compass, LogIn, LogOut, Map, User } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import BrandLogo from '../ui/BrandLogo'
import ThemeToggle from '../ui/ThemeToggle'

const desktopLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-brand-indigo text-white shadow-sm dark:bg-brand-indigo-dark dark:text-slate-950'
      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-indigo dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
  }`

const mobileLinkClass = ({ isActive }) =>
  `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
    isActive
      ? 'text-brand-indigo dark:text-brand-indigo-dark'
      : 'text-slate-500 dark:text-slate-400'
  }`

export default function AppLayout() {
  const { user, isAuthenticated, logout, savedIds } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-cream text-slate-900 transition-colors dark:bg-surface-dark dark:text-slate-100">
      {/* Cabecera superior (desktop y móvil) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-surface-dark-card/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <BrandLogo />

          {/* Navegación escritorio */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            <NavLink to="/" end className={desktopLinkClass}>
              <Compass className="h-4 w-4" />
              Explorar
            </NavLink>
            <NavLink to="/mapa" className={desktopLinkClass}>
              <Map className="h-4 w-4" />
              Mapa
            </NavLink>
            <NavLink to="/mi-agenda" className={desktopLinkClass}>
              <CalendarHeart className="h-4 w-4" />
              Mi Agenda
              {isAuthenticated && savedIds.size > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-ocre px-1.5 text-[11px] font-bold text-white dark:bg-brand-ocre-dark dark:text-slate-950">
                  {savedIds.size}
                </span>
              )}
            </NavLink>
          </nav>

          {/* Acciones derechas */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/perfil"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface-cream px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-brand-indigo/40 dark:border-slate-700 dark:bg-surface-dark dark:text-slate-200"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-indigo text-xs font-bold text-white dark:bg-brand-indigo-dark dark:text-slate-950">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="max-w-28 truncate">{user?.name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-500/40 dark:hover:text-red-400"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-indigo px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-indigo/90 dark:bg-brand-indigo-dark dark:text-slate-950 dark:hover:bg-brand-indigo-dark/90"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Entrar</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 pb-20 md:pb-10">
        <Outlet />
      </main>

      {/* Footer escritorio */}
      <footer className="hidden border-t border-slate-200/80 bg-white py-6 text-sm text-slate-500 md:block dark:border-slate-800 dark:bg-surface-dark-card dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
          <p>
            <strong className="font-display text-brand-indigo dark:text-brand-indigo-dark">Plan</strong>
            <strong className="font-display text-brand-ocre dark:text-brand-ocre-dark">CyL</strong> ·
            Datos Abiertos de la Junta de Castilla y León · Previsión Open-Meteo
          </p>
          <p className="text-xs">Proyecto Intermodular 2º DAW</p>
        </div>
      </footer>

      {/* Navegación inferior fija en móvil (<md) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 flex border-t border-slate-200/90 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-surface-dark-card/95"
        aria-label="Navegación móvil"
      >
        <NavLink to="/" end className={mobileLinkClass}>
          <Compass className="h-5 w-5" />
          <span>Explorar</span>
        </NavLink>
        <NavLink to="/mapa" className={mobileLinkClass}>
          <Map className="h-5 w-5" />
          <span>Mapa</span>
        </NavLink>
        <NavLink to="/mi-agenda" className={mobileLinkClass}>
          <div className="relative">
            <CalendarHeart className="h-5 w-5" />
            {isAuthenticated && savedIds.size > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-ocre px-1 text-[10px] font-bold text-white dark:bg-brand-ocre-dark dark:text-slate-950">
                {savedIds.size}
              </span>
            )}
          </div>
          <span>Mi Agenda</span>
        </NavLink>
        <NavLink to={isAuthenticated ? '/perfil' : '/login'} className={mobileLinkClass}>
          <User className="h-5 w-5" />
          <span>{isAuthenticated ? 'Perfil' : 'Entrar'}</span>
        </NavLink>
      </nav>
    </div>
  )
}
