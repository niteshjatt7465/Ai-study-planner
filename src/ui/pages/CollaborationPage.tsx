import { useEffect, useState } from 'react'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'

type Group = { _id: string; name: string; subjects: string[]; members: string[] }

export function CollaborationPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [name, setName] = useState('')
  const [subjects, setSubjects] = useState('DSA, DBMS')

  async function load() {
    const res = await api.get('/collab/groups')
    setGroups((res.data.groups || []) as Group[])
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <Card title="Collaboration Mode">
      <div className="grid gap-4">
        <div className="grid gap-2 rounded-xl border border-border p-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Group name" className="rounded-lg border border-border bg-bg px-3 py-2 text-sm" />
          <input value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Subjects comma separated" className="rounded-lg border border-border bg-bg px-3 py-2 text-sm" />
          <button
            onClick={async () => {
              await api.post('/collab/groups', { name, subjects: subjects.split(',').map((x) => x.trim()).filter(Boolean) })
              setName('')
              await load()
            }}
            className="w-fit rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg"
          >
            Create Group
          </button>
        </div>

        <div className="grid gap-2">
          {groups.map((g) => (
            <div key={g._id} className="rounded-lg border border-border px-3 py-2">
              <div className="font-medium">{g.name}</div>
              <div className="text-xs text-muted">{g.subjects.join(', ') || 'No subjects'} • {g.members.length} members</div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

