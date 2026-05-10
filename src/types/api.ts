export type PlanTask = {
  id: string
  title: string
  subject: string
  day: string
  startTime: string
  durationMins: number
  status: 'pending' | 'done' | 'missed'
}

export type StudyPlan = {
  _id: string
  title: string
  studyHoursPerDay: number
  subjects: Array<{ name: string; deadline?: string; priority: number }>
  schedule: PlanTask[]
  progress: { completedTasks: number; totalTasks: number; streakDays: number }
  aiSummary: string
  createdAt: string
}

