// Database table interfaces
export interface JournalEntry {
  id: string
  user_id: string
  title: string | null
  content: string
  entry_date: string
  created_at: string
  updated_at: string
}

export interface StudyTask {
  id: string
  user_id: string
  title: string
  description: string | null
  subject: string | null
  status: "pending" | "in-progress" | "completed"
  due_date: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface HealthMetric {
  id: string
  user_id: string
  metric_date: string
  steps: number
  water_intake_ml: number
  sleep_hours: number
  created_at: string
  updated_at: string
}

export interface PomodoroSession {
  id: string
  user_id: string
  session_date: string
  sessions_completed: number
  total_focus_time: number // in minutes
  created_at: string
  updated_at: string
}

export interface ProductivityStats {
  id: string
  user_id: string
  date: string
  journal_entries: number
  study_tasks_completed: number
  pomodoro_sessions: number
  health_metrics_logged: number
  created_at: string
  updated_at: string
}

// Form data interfaces
export interface JournalEntryForm {
  title: string
  content: string
  entryDate: string
}

export interface StudyTaskForm {
  title: string
  description: string
  subject: string
  dueDate: string
}

export interface HealthMetricForm {
  steps: number
  waterIntakeMl: number
  sleepHours: number
  metricDate: string
}

// API response interfaces
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  error?: string
}

// Auth interfaces
export interface AuthUser {
  id: string
  email: string
  created_at: string
  updated_at: string
}

// Dashboard stats interface
export interface DashboardStats {
  totalJournalEntries: number
  totalStudyTasks: number
  completedStudyTasks: number
  totalPomodoroSessions: number
  healthMetricsThisWeek: number
  averageStepsThisWeek: number
  averageSleepThisWeek: number
} 