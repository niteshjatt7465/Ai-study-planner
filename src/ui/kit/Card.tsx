import React from 'react'

export function Card({
  title,
  right,
  children,
}: {
  title?: string
  right?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-panel p-5 shadow-soft">
      {title ? (
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold">{title}</div>
          {right ? <div className="shrink-0">{right}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

