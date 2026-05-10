import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, setAuthToken } from '../lib/api'

export type AuthUser = {
  id: string
  name: string
  email: string
  phone?: string
  role: 'user' | 'admin'
}

type AuthCtx = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  loginWithToken: (token: string) => Promise<void>
  logout: () => Promise<void>
  refreshMe: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)
const TOKEN_KEY = 'mitraai_token'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setAuthToken(token)
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  }, [token])

  async function refreshMe() {
    const res = await api.get('/auth/me')
    setUser(res.data.user)
  }

  async function loginWithToken(t: string) {
    setToken(t)
    await refreshMe()
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      setToken(null)
      setUser(null)
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        if (token) await refreshMe()
      } catch {
        setToken(null)
        setUser(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo<AuthCtx>(() => ({ user, token, loading, loginWithToken, logout, refreshMe }), [user, token, loading])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth must be used within AuthProvider')
  return v
}

