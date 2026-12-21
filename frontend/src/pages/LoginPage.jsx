import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/ui/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { extractApiError } from '../utils/formatters'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/'
  const noticeMessage = location.state?.message || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await login({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(extractApiError(err, 'Credenciales incorrectas.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-surface-dark-card">
        <div className="flex justify-center">
          <BrandLogo showTagline={false} />
        </div>

        <h1 className="mt-5 text-center font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Inicia sesión en PlanCyL
        </h1>
        <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
          Guarda tus planes en Mi Agenda y valora espacios culturales.
        </p>

        {noticeMessage && (
          <div className="mt-4 rounded-xl bg-brand-ocre/10 px-3.5 py-2.5 text-xs font-semibold text-brand-ocre dark:bg-brand-ocre-dark/15 dark:text-brand-ocre-dark">
            {noticeMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Correo electrónico
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.es"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-indigo px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-indigo/90 disabled:opacity-50 dark:bg-brand-indigo-dark dark:text-slate-950"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
          ¿Aún no tienes cuenta?{' '}
          <Link
            to="/registro"
            state={location.state}
            className="font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
          >
            Crear cuenta gratis
          </Link>
        </p>
      </div>
    </div>
  )
}
