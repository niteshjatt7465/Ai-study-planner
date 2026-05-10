import { useEffect, useState } from 'react'
import { Card } from '../../kit/Card'
import { api } from '../../../lib/api'

type User = { id: string; name: string; email: string; phone: string; role: 'user' | 'admin'; createdAt: string }
type Log = { _id: string; route: string; method: string; createdAt: string; ip: string }

export function AdminPanelPage() {
  const [users, setUsers] = useState<User[]>([])
  const [logs, setLogs] = useState<Log[]>([])

  async function load() {
    const [u, l] = await Promise.all([api.get('/admin/users'), api.get('/admin/logs?limit=40')])
    setUsers((u.data.users || []) as User[])
    setLogs((l.data.logs || []) as Log[])
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="grid gap-4">
      <Card title="Users">
        <div className="grid gap-2">
          {users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
              <div>
                <div className="font-medium">{u.name || u.email || u.phone || u.id}</div>
                <div className="text-xs text-muted">{u.email || 'No email'} • {u.phone || 'No phone'} • {u.role}</div>
              </div>
              <div className="flex gap-2">
                {u.role !== 'admin' ? (
                  <button
                    onClick={async () => {
                      await api.post(`/admin/users/${u.id}/grant-admin`)
                      await load()
                    }}
                    className="rounded-lg border border-border px-2 py-1 text-xs"
                  >
                    Grant admin
                  </button>
                ) : null}
                <button
                  onClick={async () => {
                    await api.delete(`/admin/users/${u.id}`)
                    await load()
                  }}
                  className="rounded-lg border border-danger/40 bg-danger/10 px-2 py-1 text-xs text-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Activity Logs">
        <div className="grid gap-2">
          {logs.map((l) => (
            <div key={l._id} className="rounded-lg border border-border px-3 py-2 text-sm">
              <div className="font-medium">{l.method} {l.route}</div>
              <div className="text-xs text-muted">{l.ip || 'NA'} • {new Date(l.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

