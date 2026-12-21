import { CheckCircle2, LogOut, ShieldCheck, User } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ThemeToggle from '../components/ui/ThemeToggle'
import { useAuth } from '../context/AuthContext'
import { CYL_PROVINCES, extractApiError } from '../utils/formatters'

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name || '')
  const [defaultProvince, setDefaultProvince] = useState(user?.default_province || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus({ type: '', text: '' })

    try {
      await updateProfile({
        name: name.trim(),
        default_province: defaultProvince || null,
        avatar_url: avatarUrl.trim() || null,
      })
      setStatus({ type: 'ok', text: 'Perfil actualizado correctamente.' })
    } catch (err) {
      setStatus({ type: 'error', text: extractApiError(err, 'No se pudo actualizar el perfil.') })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-surface-dark-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-indigo font-display text-xl font-extrabold text-white dark:bg-brand-indigo-dark dark:text-slate-950">
              {user?.name?.charAt(0)?.toUpperCase() || <User className="h-6 w-6" />}
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {user?.name}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
              {user?.role === 'admin' && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-ocre/15 px-2.5 py-0.5 text-[11px] font-bold text-brand-ocre dark:bg-brand-ocre-dark/20 dark:text-brand-ocre-dark">
                  <ShieldCheck className="h-3 w-3" />
                  Administrador
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Nombre completo
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="profile-province" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Provincia habitual
            </label>
            <select
              id="profile-province"
              value={defaultProvince}
              onChange={(e) => setDefaultProvince(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            >
              <option value="">Sin preferencia</option>
              {CYL_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-avatar" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              URL de avatar (opcional)
            </label>
            <input
              id="profile-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-surface-cream px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-indigo focus:outline-none dark:border-slate-700 dark:bg-surface-dark dark:text-white"
            />
          </div>

          {status.text && (
            <p
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                status.type === 'ok'
                  ? 'text-brand-emerald dark:text-brand-emerald-dark'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {status.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-brand-indigo px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-indigo/90 disabled:opacity-50 dark:bg-brand-indigo-dark dark:text-slate-950"
          >
            {saving ? 'Guardando cambios...' : 'Guardar cambios'}
          </button>
        </form>
      </div>
    </div>
  )
}
