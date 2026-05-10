import { useEffect, useState } from 'react'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'

type Item = { title: string; hint: string }

export function CareerPage() {
  const [internships, setInternships] = useState<Item[]>([])
  const [practice, setPractice] = useState<Item[]>([])

  useEffect(() => {
    ;(async () => {
      const [a, b] = await Promise.all([api.get('/career/internships'), api.get('/career/coding-practice')])
      setInternships((a.data.items || []) as Item[])
      setPractice((b.data.items || []) as Item[])
    })()
  }, [])

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Internship Resources">
        <ul className="grid gap-2">
          {internships.map((x, i) => (
            <li key={i} className="rounded-lg border border-border px-3 py-2 text-sm">
              <div className="font-medium">{x.title}</div>
              <div className="text-xs text-muted">{x.hint}</div>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Coding Practice">
        <ul className="grid gap-2">
          {practice.map((x, i) => (
            <li key={i} className="rounded-lg border border-border px-3 py-2 text-sm">
              <div className="font-medium">{x.title}</div>
              <div className="text-xs text-muted">{x.hint}</div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

