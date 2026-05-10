import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'
import type { StudyPlan } from '../../types/api'

export function PlansPage() {
  const [plans, setPlans] = useState<StudyPlan[]>([])

  useEffect(() => {
    ;(async () => {
      const res = await api.get('/study-plans')
      setPlans((res.data.plans || []) as StudyPlan[])
    })()
  }, [])

  return (
    <Card title="All Study Plans">
      <div className="grid gap-2">
        {plans.map((p) => (
          <Link key={p._id} to={`/plans/${p._id}`} className="rounded-xl border border-border p-3 hover:bg-bg">
            <div className="font-medium">{p.title}</div>
            <div className="text-xs text-muted">
              {p.schedule.length} tasks • done {p.progress.completedTasks}/{p.progress.totalTasks}
            </div>
          </Link>
        ))}
        {!plans.length ? <div className="text-sm text-muted">No plans found.</div> : null}
      </div>
    </Card>
  )
}

