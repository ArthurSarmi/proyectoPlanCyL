import { createContext, useContext, useState } from 'react'
import apiClient from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('plancyl-token'))

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem('plancyl-token', nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }

  const clearSession = () => {
    localStorage.removeItem('plancyl-token')
    setToken(null)
    setUser(null)
  }

  const fetchMe = async () => {
    if (!token) return null
    const { data } = await apiClient.get('/auth/me')
    setUser(data.data ?? data)
    return data
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        saveSession,
        clearSession,
        fetchMe,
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
