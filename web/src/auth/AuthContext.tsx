import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getToken, onUnauthorized, setToken } from '../api/client'
import type { Me } from '../api/types'

interface AuthState {
  user: Me | null
  loading: boolean
  isAdmin: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  const [loading, setLoading] = useState(() => getToken() !== null)

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  // Sayfa yenilenince elimizde token varsa kim olduğumuzu sunucuya soralım.
  useEffect(() => {
    if (!getToken()) return
    api
      .me()
      .then(setUser)
      .catch(logout)
      .finally(() => setLoading(false))
  }, [logout])

  // Token süresi dolarsa herhangi bir istek 401 alır; oturumu kapatırız.
  useEffect(() => {
    const unsubscribe = onUnauthorized(logout)
    return () => {
      unsubscribe()
    }
  }, [logout])

  const login = useCallback(async (username: string, password: string) => {
    const res = await api.login(username, password)
    setToken(res.token)
    setUser(await api.me())
  }, [])

  const value = useMemo<AuthState>(
    () => ({ user, loading, isAdmin: user?.roles.includes('ADMIN') ?? false, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı')
  return ctx
}
