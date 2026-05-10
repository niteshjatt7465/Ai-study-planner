import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../../components/ThemeToggle'
import { useAuth } from '../../auth/AuthProvider'
import { LogOut } from 'lucide-react'

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-xl px-3 py-2 text-sm transition',
          isActive ? 'bg-primary text-primaryFg shadow-soft' : 'text-muted hover:bg-panel hover:text-text',
        ].join(' ')
      }
      end
    >
      {label}
    </NavLink>
  )
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="sticky top-0 z-20 border-b border-border bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary shadow-soft" />
            <div className="leading-tight">
              <div className="text-sm font-semibold">MitraAI Study Planner</div>
              <div className="text-xs text-muted">Smart plan • revision • progress • MitraAI</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <button
                type="button"
                onClick={async () => {
                  await logout()
                  navigate('/login')
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-panel px-3 py-2 text-sm text-text shadow-soft transition hover:opacity-90"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-xl border border-border bg-panel p-3 shadow-soft">
          <div className="mb-2 px-2 text-xs font-semibold text-muted">Menu</div>
          <div className="flex flex-wrap gap-2 md:flex-col">
            <NavItem to="/dashboard" label="Dashboard" />
            <NavItem to="/planner" label="AI Planner" />
            <NavItem to="/plans" label="My Plans" />
            <NavItem to="/chat" label="MitraAI Chat" />
            <NavItem to="/pomodoro" label="Pomodoro" />
            <NavItem to="/notes" label="Notes" />
            <NavItem to="/collab" label="Collaboration" />
            <NavItem to="/career" label="Career" />
            <NavItem to="/admin" label="Admin OTP Login" />
            {user?.role === 'admin' ? <NavItem to="/admin/panel" label="Admin Panel" /> : null}
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

