import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../kit/Card'
import { api } from '../../../lib/api'
import { useAuth } from '../../../auth/AuthProvider'

export function AdminLoginPage() {
  const nav = useNavigate()
  const { loginWithToken } = useAuth()
  const [emailOtp, setEmailOtp] = useState('')
  const [phoneOtp, setPhoneOtp] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  return (
    <Card title="Admin OTP Login">
      <div className="grid gap-3">
        <p className="text-sm text-muted">OTP will be sent to configured admin email and phone.</p>
        <button
          onClick={async () => {
            await api.post('/admin/request-otp')
            setMsg('OTP sent. Check admin email + phone.')
          }}
          className="w-fit rounded-xl border border-border bg-bg px-4 py-2 text-sm"
        >
          Request OTP
        </button>

        <input value={emailOtp} onChange={(e) => setEmailOtp(e.target.value)} placeholder="Email OTP" className="rounded-xl border border-border bg-bg px-3 py-2 text-sm" />
        <input value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} placeholder="Phone OTP" className="rounded-xl border border-border bg-bg px-3 py-2 text-sm" />
        <button
          onClick={async () => {
            try {
              const res = await api.post('/admin/verify-otp', { emailOtp, phoneOtp })
              await loginWithToken(res.data.token as string)
              nav('/admin/panel')
            } catch (e: any) {
              setMsg(e?.response?.data?.error || 'OTP verify failed')
            }
          }}
          className="w-fit rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg"
        >
          Verify OTP
        </button>
        {msg ? <div className="text-sm text-muted">{msg}</div> : null}
      </div>
    </Card>
  )
}

