import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'
import type { StudyPlan } from '../../types/api'

type SummaryStats = { plans: number; tasks: number; done: number; missed: number; completionRate: number }

export function DashboardPage() {
  const [stats, setStats] = useState<SummaryStats | null>(null)
  const [plans, setPlans] = useState<StudyPlan[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        const [s, p] = await Promise.all([api.get('/study-plans/stats/summary'), api.get('/study-plans')])
        setStats(s.data.stats as SummaryStats)
        setPlans((p.data.plans || []) as StudyPlan[])
      } catch {
        setStats(null)
      }
    })()
  }, [])

  const upcomingDeadlines = useMemo(() => {
    return plans
      .flatMap((plan) => plan.subjects.map((s) => ({ plan: plan.title, name: s.name, deadline: s.deadline })))
      .filter((x) => !!x.deadline)
      .slice(0, 6)
  }, [plans])

  return (
    <div className="grid gap-4">
      <Card title="Overview">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Mini title="Plans" value={String(stats?.plans ?? 0)} />
          <Mini title="Tasks" value={String(stats?.tasks ?? 0)} />
          <Mini title="Done" value={String(stats?.done ?? 0)} />
          <Mini title="Missed" value={String(stats?.missed ?? 0)} />
          <Mini title="Completion" value={`${Math.round((stats?.completionRate ?? 0) * 100)}%`} />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Previous Study Plans" right={<Link className="text-xs text-muted underline" to="/plans">View all</Link>}>
          <div className="grid gap-2 text-sm">
            {plans.slice(0, 5).map((p) => (
              <Link key={p._id} to={`/plans/${p._id}`} className="rounded-lg border border-border px-3 py-2 hover:bg-bg">
                <div className="font-medium">{p.title}</div>
                <div className="text-xs text-muted">{p.schedule.length} tasks • {new Date(p.createdAt).toLocaleDateString()}</div>
              </Link>
            ))}
            {!plans.length ? <div className="text-sm text-muted">No plans yet. Create one from AI Planner.</div> : null}
          </div>
        </Card>

        <Card title="Upcoming Deadlines">
          <div className="grid gap-2 text-sm">
            {upcomingDeadlines.map((d, i) => (
              <div key={`${d.name}-${i}`} className="rounded-lg border border-border px-3 py-2">
                <div className="font-medium">{d.name}</div>
                <div className="text-xs text-muted">{d.plan} • {new Date(d.deadline || '').toLocaleDateString()}</div>
              </div>
            ))}
            {!upcomingDeadlines.length ? <div className="text-sm text-muted">No deadlines added yet.</div> : null}
          </div>
        </Card>
      </div>
    </div>
  )
}

function Mini({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-bg px-3 py-3">
      <div className="text-xs text-muted">{title}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  )
}

