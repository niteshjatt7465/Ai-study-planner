import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../ui/layouts/AppLayout'
import { RequireAuth } from '../ui/guards/RequireAuth'
import { RequireAdmin } from '../ui/guards/RequireAdmin'
import { LoginPage } from '../ui/pages/LoginPage'
import { RegisterPage } from '../ui/pages/RegisterPage'
import { DashboardPage } from '../ui/pages/DashboardPage'
import { PlannerPage } from '../ui/pages/PlannerPage'
import { PlansPage } from '../ui/pages/PlansPage'
import { PlanDetailPage } from '../ui/pages/PlanDetailPage'
import { ChatPage } from '../ui/pages/ChatPage'
import { PomodoroPage } from '../ui/pages/PomodoroPage'
import { NotesPage } from '../ui/pages/NotesPage'
import { CollaborationPage } from '../ui/pages/CollaborationPage'
import { CareerPage } from '../ui/pages/CareerPage'
import { AdminLoginPage } from '../ui/pages/admin/AdminLoginPage'
import { AdminPanelPage } from '../ui/pages/admin/AdminPanelPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'admin', element: <AdminLoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'planner', element: <PlannerPage /> },
          { path: 'plans', element: <PlansPage /> },
          { path: 'plans/:id', element: <PlanDetailPage /> },
          { path: 'chat', element: <ChatPage /> },
          { path: 'pomodoro', element: <PomodoroPage /> },
          { path: 'notes', element: <NotesPage /> },
          { path: 'collab', element: <CollaborationPage /> },
          { path: 'career', element: <CareerPage /> },
          {
            element: <RequireAdmin />,
            children: [{ path: 'admin/panel', element: <AdminPanelPage /> }],
          },
        ],
      },
    ],
  },
])

