import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-surface-cream text-slate-700 transition hover:border-brand-indigo/40 hover:text-brand-indigo dark:border-slate-700 dark:bg-surface-dark dark:text-slate-200 dark:hover:border-brand-indigo-dark/50 ${className}`}
      aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-brand-ocre-dark" />
      ) : (
        <Moon className="h-4 w-4 text-brand-indigo" />
      )}
    </button>
  )
}
