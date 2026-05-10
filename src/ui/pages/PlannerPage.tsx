import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'

type SubjectInput = { name: string; deadline?: string; priority: number }

export function PlannerPage() {
  const nav = useNavigate()
  const [title, setTitle] = useState('My Study Plan')
  const [hours, setHours] = useState(4)
  const [subjects, setSubjects] = useState<SubjectInput[]>([
    { name: 'DSA', priority: 5 },
    { name: 'DBMS', priority: 4 },
    { name: 'OS', priority: 4 },
    { name: 'CN', priority: 3 },
  ])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  return (
    <div className="grid gap-4">
      <Card title="AI Study Planner">
        <div className="grid gap-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border border-border bg-bg px-3 py-2 text-sm" />
          <div className="grid gap-2">
            <label className="text-xs text-muted">Study hours per day: {hours}</label>
            <input type="range" min={1} max={12} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          </div>

          <div className="grid gap-2">
            {subjects.map((s, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-border p-3 md:grid-cols-3">
                <input
                  value={s.name}
                  onChange={(e) => setSubjects((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                  className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
                  placeholder="Subject"
                />
                <input
                  type="date"
                  value={s.deadline || ''}
                  onChange={(e) => setSubjects((prev) => prev.map((x, i) => (i === idx ? { ...x, deadline: e.target.value || undefined } : x)))}
                  className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={s.priority}
                  onChange={(e) => setSubjects((prev) => prev.map((x, i) => (i === idx ? { ...x, priority: Number(e.target.value) } : x)))}
                  className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubjects((prev) => [...prev, { name: '', priority: 3 }])}
              className="rounded-xl border border-border bg-bg px-4 py-2 text-sm"
            >
              Add Subject
            </button>
            <button
              onClick={async () => {
                setLoading(true)
                setMsg(null)
                try {
                  const payload = {
                    title,
                    studyHoursPerDay: hours,
                    subjects: subjects
                      .filter((s) => s.name.trim())
                      .map((s) => ({
                        name: s.name.trim(),
                        deadline: s.deadline ? new Date(s.deadline).toISOString() : undefined,
                        priority: s.priority,
                      })),
                  }
                  const res = await api.post('/ai/plan', payload)
                  setMsg('Plan generated successfully')
                  nav(`/plans/${res.data.plan._id as string}`)
                } catch (e: any) {
                  setMsg(e?.response?.data?.error || 'Failed to generate plan')
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg disabled:opacity-60"
            >
              {loading ? 'Generating...' : 'Generate AI Plan'}
            </button>
          </div>

          {msg ? <div className="text-sm text-muted">{msg}</div> : null}
        </div>
      </Card>
    </div>
  )
}

