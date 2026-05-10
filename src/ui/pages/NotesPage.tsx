import { useEffect, useState } from 'react'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'
import { env } from '../../config/env'

type Note = { _id: string; title: string; filename: string; originalName: string; createdAt: string }

export function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)

  async function loadNotes() {
    const res = await api.get('/notes')
    setNotes((res.data.notes || []) as Note[])
  }

  useEffect(() => {
    void loadNotes()
  }, [])

  return (
    <Card title="Notes Organizer">
      <div className="grid gap-4">
        <div className="grid gap-2 rounded-xl border border-border p-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title" className="rounded-lg border border-border bg-bg px-3 py-2 text-sm" />
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
          <button
            onClick={async () => {
              if (!file || !title.trim()) return
              const form = new FormData()
              form.append('title', title.trim())
              form.append('file', file)
              await api.post('/notes/upload', form)
              setTitle('')
              setFile(null)
              await loadNotes()
            }}
            className="w-fit rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg"
          >
            Upload
          </button>
        </div>

        <div className="grid gap-2">
          {notes.map((n) => (
            <a
              key={n._id}
              target="_blank"
              rel="noreferrer"
              href={`${env.API_BASE_URL.replace(/\/$/, '')}/uploads/${n.filename}`}
              className="rounded-lg border border-border px-3 py-2 hover:bg-bg"
            >
              <div className="font-medium">{n.title}</div>
              <div className="text-xs text-muted">{n.originalName} • {new Date(n.createdAt).toLocaleString()}</div>
            </a>
          ))}
          {!notes.length ? <div className="text-sm text-muted">No notes uploaded.</div> : null}
        </div>
      </div>
    </Card>
  )
}

