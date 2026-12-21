import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/ui/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { CYL_PROVINCES, extractApiError } from '../utils/formatters'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [defaultProvince, setDefaultProvince] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
        default_province: defaultProvince || null,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(extractApiError(err, 'No se pudo completar el registro.'))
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
          Crea tu cuenta en PlanCyL
        </h1>
        <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
          Organiza tu agenda cultural en Castilla y León en segundos.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Nombre
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Correo electrónico
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-province" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Provincia habitual (opcional)
            </label>
            <select
              id="reg-province"
              value={defaultProvince}
              onChange={(e) => setDefaultProvince(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            >
              <option value="">Toda Castilla y León</option>
              {CYL_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-pass" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Contraseña
              </label>
              <input
                id="reg-pass"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 8 caracteres"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="reg-pass-conf" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Repetir contraseña
              </label>
              <input
                id="reg-pass-conf"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Repite contraseña"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
              />
            </div>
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
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-bold text-brand-indigo hover:underline dark:text-brand-indigo-dark"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
