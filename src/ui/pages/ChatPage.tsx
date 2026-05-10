import { useState } from 'react'
import { Card } from '../kit/Card'
import { api } from '../../lib/api'

type Msg = { role: 'user' | 'assistant'; content: string }

export function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: 'Hi! Main MitraAI hoon. Aaj kis subject mein help chahiye?' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  return (
    <Card title="MitraAI Chat">
      <div className="grid gap-3">
        <div className="max-h-[55vh] space-y-2 overflow-auto rounded-xl border border-border bg-bg p-3">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[88%] rounded-xl px-3 py-2 text-sm ${m.role === 'user' ? 'ml-auto bg-primary text-primaryFg' : 'bg-panel'}`}>
              {m.content}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask doubt, revision tip, resources..."
            className="flex-1 rounded-xl border border-border bg-bg px-3 py-2 text-sm"
          />
          <button
            disabled={!input.trim() || loading}
            onClick={async () => {
              const q = input.trim()
              setInput('')
              setMessages((p) => [...p, { role: 'user', content: q }])
              setLoading(true)
              try {
                const res = await api.post('/ai/chat', { message: q })
                setMessages((p) => [...p, { role: 'assistant', content: String(res.data.answer || '') }])
              } catch (e: any) {
                setMessages((p) => [...p, { role: 'assistant', content: e?.response?.data?.error || 'Chat failed.' }])
              } finally {
                setLoading(false)
              }
            }}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg disabled:opacity-60"
          >
            Send
          </button>
        </div>
      </div>
    </Card>
  )
}

