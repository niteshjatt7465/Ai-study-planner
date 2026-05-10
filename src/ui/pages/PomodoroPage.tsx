import { useEffect, useState } from 'react'
import { Card } from '../kit/Card'

export function PomodoroPage() {
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [lastInputAt, setLastInputAt] = useState(Date.now())
  const [inactiveAlert, setInactiveAlert] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          const nextBreak = !isBreak
          setIsBreak(nextBreak)
          return nextBreak ? 5 * 60 : 25 * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, isBreak])

  useEffect(() => {
    const onActivity = () => setLastInputAt(Date.now())
    window.addEventListener('mousemove', onActivity)
    window.addEventListener('keydown', onActivity)
    const id = setInterval(() => setInactiveAlert(Date.now() - lastInputAt > 60_000), 4000)
    return () => {
      window.removeEventListener('mousemove', onActivity)
      window.removeEventListener('keydown', onActivity)
      clearInterval(id)
    }
  }, [lastInputAt])

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <Card title="Pomodoro Timer">
      <div className="grid gap-4">
        <div className="text-4xl font-bold tracking-wider">{mm}:{ss}</div>
        <div className="text-sm text-muted">{isBreak ? 'Break session' : 'Focus session'}</div>
        <div className="flex gap-2">
          <button onClick={() => setRunning((x) => !x)} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primaryFg">
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={() => {
              setRunning(false)
              setIsBreak(false)
              setSeconds(25 * 60)
            }}
            className="rounded-xl border border-border bg-bg px-4 py-2 text-sm"
          >
            Reset
          </button>
        </div>
        {inactiveAlert ? <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm">Distraction alert: 1 min inactive. Back to focus mode.</div> : null}
      </div>
    </Card>
  )
}

