import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { api } from '../../lib/api'
import { useAuth } from '../../auth/AuthProvider'
import { googleAuthEnabled } from '../../config/env'
import { Card } from '../kit/Card'

export function LoginPage() {
  const nav = useNavigate()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from || '/dashboard'
  const { loginWithToken } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)

  return (
    <div className="grid gap-4">
      <Card title="Login">
        <div className="grid gap-3">
          <div className="grid gap-2">
            <label className="text-xs text-muted">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder="you@example.com"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-xs text-muted">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
              placeholder="••••••••"
              type="password"
            />
          </div>

          {err ? <div className="text-sm text-danger">{err}</div> : null}

          <button
            type="button"
            onClick={async () => {
              setErr(null)
              try {
                const res = await api.post('/auth/login', { email, password })
                await loginWithToken(res.data.token)
                nav(from)
              } catch (e: any) {
                setErr(e?.response?.data?.error || 'Login failed')
              }
            }}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg shadow-soft transition hover:opacity-90"
          >
            Login
          </button>

          {googleAuthEnabled ? (
            <div className="mt-2 grid gap-2">
              <div className="text-xs text-muted">Or login with Google</div>
              <div className="w-fit">
                <GoogleLogin
                  onSuccess={async (cred) => {
                    try {
                      setErr(null)
                      const idToken = cred.credential
                      if (!idToken) return setErr('Google login failed')
                      const res = await api.post('/auth/google', { idToken })
                      await loginWithToken(res.data.token)
                      nav(from)
                    } catch (e: any) {
                      setErr(e?.response?.data?.error || 'Google login failed')
                    }
                  }}
                  onError={() => setErr('Google login failed')}
                />
              </div>
            </div>
          ) : (
            <div className="mt-2 rounded-xl border border-dashed border-border px-3 py-2 text-xs text-muted">
              Google login enable karne ke liye `frontend/.env` me `VITE_GOOGLE_CLIENT_ID` set karo.
            </div>
          )}

          <div className="text-sm text-muted">
            New here?{' '}
            <Link className="text-text underline decoration-border" to="/register">
              Create account
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}

