import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'
import type { StudyPlan, PlanTask } from '../../types/api'

export function PlanDetailPage() {
  const { id } = useParams()
  const [plan, setPlan] = useState<StudyPlan | null>(null)

  async function loadPlan() {
    if (!id) return
    const res = await api.get(`/study-plans/${id}`)
    setPlan(res.data.plan as StudyPlan)
  }

  useEffect(() => {
    void loadPlan()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const grouped = useMemo(() => {
    const map = new Map<string, PlanTask[]>()
    for (const t of plan?.schedule || []) {
      const arr = map.get(t.day) || []
      arr.push(t)
      map.set(t.day, arr)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [plan])

  if (!plan) return <Card title="Plan details">Loading...</Card>

  return (
    <div className="grid gap-4">
      <Card title={plan.title}>
        <p className="text-sm text-muted">{plan.aiSummary || 'AI summary unavailable.'}</p>
      </Card>

      {grouped.map(([day, tasks]) => (
        <Card key={day} title={new Date(day).toDateString()}>
          <div className="grid gap-2">
            {tasks.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                <div>
                  <div className="font-medium">{t.title}</div>
                  <div className="text-xs text-muted">{t.subject} • {t.startTime} • {t.durationMins} mins</div>
                </div>
                <select
                  value={t.status}
                  onChange={async (e) => {
                    await api.patch(`/study-plans/${plan._id}/task/${t.id}`, { status: e.target.value })
                    await loadPlan()
                  }}
                  className="rounded-lg border border-border bg-bg px-2 py-1 text-sm"
                >
                  <option value="pending">pending</option>
                  <option value="done">done</option>
                  <option value="missed">missed</option>
                </select>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}

