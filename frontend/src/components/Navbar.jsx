import { Moon, Sun, LogOut, CalendarDays } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { darkMode, setDarkMode } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/50 dark:shadow-none">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-slate-900 dark:text-white">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
          <CalendarDays className="h-5 w-5 text-violet-400" />
          <span>AI Study Planner</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/dashboard"
            className={`rounded-xl px-3 py-2 text-sm transition ${
              pathname === "/dashboard" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/planner"
            className={`rounded-xl px-3 py-2 text-sm transition ${
              pathname === "/planner" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
            }`}
          >
            Generate Plan
          </Link>
          <Link
            to="/chat"
            className={`rounded-xl px-3 py-2 text-sm transition ${
              pathname === "/chat" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
            }`}
          >
            Chat Gabbru
          </Link>
          <Link
            to="/notes"
            className={`rounded-xl px-3 py-2 text-sm transition ${
              pathname === "/notes" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
            }`}
          >
            Notes
          </Link>
          <Link
            to="/feedback"
            className={`rounded-xl px-3 py-2 text-sm transition ${
              pathname === "/feedback" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
            }`}
          >
            Feedback
          </Link>
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className={`rounded-xl px-3 py-2 text-sm transition ${
                pathname === "/admin" ? "bg-slate-900/10 dark:bg-white/20" : "hover:bg-slate-900/5 dark:hover:bg-white/10"
              }`}
            >
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="rounded-xl p-2 hover:bg-slate-900/5 dark:hover:bg-white/10"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl px-3 py-2 text-sm hover:bg-slate-900/5 dark:hover:bg-white/10"
          >
            <span className="inline-flex items-center gap-1">
              <LogOut className="h-4 w-4" />
              {user?.name ? `Logout ${user.name.split(" ")[0]}` : "Logout"}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
