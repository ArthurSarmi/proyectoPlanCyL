import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { plancylApi } from '../api/plancylApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('plancyl-token'))
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('plancyl-token')))
  const [savedIds, setSavedIds] = useState(() => new Set())

  const clearSession = useCallback(() => {
    localStorage.removeItem('plancyl-token')
    setToken(null)
    setUser(null)
    setSavedIds(new Set())
  }, [])

  const loadSavedIds = useCallback(async () => {
    try {
      const agenda = await plancylApi.getAgenda()
      const ids = new Set([
        ...(agenda.upcoming || []).map((e) => e.id),
        ...(agenda.past || []).map((e) => e.id),
      ])
      setSavedIds(ids)
    } catch {
      setSavedIds(new Set())
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('plancyl:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('plancyl:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

    plancylApi
      .getMe()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile)
          return loadSavedIds()
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, clearSession, loadSavedIds])

  const login = async (credentials) => {
    const data = await plancylApi.login(credentials)
    localStorage.setItem('plancyl-token', data.token)
    setToken(data.token)
    setUser(data.user)
    await loadSavedIds()
    return data.user
  }

  const register = async (payload) => {
    const data = await plancylApi.register(payload)
    localStorage.setItem('plancyl-token', data.token)
    setToken(data.token)
    setUser(data.user)
    setSavedIds(new Set())
    return data.user
  }

  const logout = async () => {
    try {
      await plancylApi.logout()
    } catch {
      // Ignorar errores de red al cerrar sesión
    } finally {
      clearSession()
    }
  }

  const updateProfile = async (payload) => {
    const updated = await plancylApi.updateMe(payload)
    setUser(updated)
    return updated
  }

  const toggleSaveEvent = async (eventId) => {
    const currentlySaved = savedIds.has(eventId)
    if (currentlySaved) {
      await plancylApi.unsaveEvent(eventId)
      setSavedIds((prev) => {
        const next = new Set(prev)
        next.delete(eventId)
        return next
      })
      return false
    } else {
      await plancylApi.saveEvent(eventId)
      setSavedIds((prev) => {
        const next = new Set(prev)
        next.add(eventId)
        return next
      })
      return true
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        savedIds,
        isEventSaved: (eventId) => savedIds.has(eventId),
        login,
        register,
        logout,
        updateProfile,
        toggleSaveEvent,
        refreshSavedIds: loadSavedIds,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}
