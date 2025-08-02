import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth/auth-context"
import { DataService } from "@/lib/services/data-service"
import type { 
  JournalEntry, 
  StudyTask, 
  HealthMetric, 
  PomodoroSession, 
  ProductivityStats,
  ApiResponse 
} from "@/lib/types"

interface UseDataOptions {
  autoFetch?: boolean
  limit?: number
  status?: string
  startDate?: string
  endDate?: string
}

export function useJournalEntries(options: UseDataOptions = {}) {
  const { user, isUsingMockAuth } = useAuth()
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getJournalEntries(user.id, options.limit)
    
    if (result.success && result.data) {
      setEntries(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, options.limit])

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchEntries()
    }
  }, [fetchEntries, options.autoFetch])

  return {
    entries,
    loading,
    error,
    refetch: fetchEntries
  }
}

export function useStudyTasks(options: UseDataOptions = {}) {
  const { user, isUsingMockAuth } = useAuth()
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getStudyTasks(user.id, options.status)
    
    if (result.success && result.data) {
      setTasks(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, options.status])

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchTasks()
    }
  }, [fetchTasks, options.autoFetch])

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks
  }
}

export function useHealthMetrics(options: UseDataOptions = {}) {
  const { user, isUsingMockAuth } = useAuth()
  const [metrics, setMetrics] = useState<HealthMetric[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getHealthMetrics(user.id, options.startDate, options.endDate)
    
    if (result.success && result.data) {
      setMetrics(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, options.startDate, options.endDate])

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchMetrics()
    }
  }, [fetchMetrics, options.autoFetch])

  return {
    metrics,
    loading,
    error,
    refetch: fetchMetrics
  }
}

export function useHealthMetricByDate(date: string) {
  const { user, isUsingMockAuth } = useAuth()
  const [metric, setMetric] = useState<HealthMetric | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMetric = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getHealthMetricByDate(user.id, date)
    
    if (result.success) {
      setMetric(result.data || null)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, date])

  useEffect(() => {
    fetchMetric()
  }, [fetchMetric])

  return {
    metric,
    loading,
    error,
    refetch: fetchMetric
  }
}

export function usePomodoroSessions(options: UseDataOptions = {}) {
  const { user, isUsingMockAuth } = useAuth()
  const [sessions, setSessions] = useState<PomodoroSession[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSessions = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getPomodoroSessions(user.id, options.startDate, options.endDate)
    
    if (result.success && result.data) {
      setSessions(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, options.startDate, options.endDate])

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchSessions()
    }
  }, [fetchSessions, options.autoFetch])

  return {
    sessions,
    loading,
    error,
    refetch: fetchSessions
  }
}

export function useProductivityStats(options: UseDataOptions = {}) {
  const { user, isUsingMockAuth } = useAuth()
  const [stats, setStats] = useState<ProductivityStats[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getProductivityStats(user.id, options.startDate, options.endDate)
    
    if (result.success && result.data) {
      setStats(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth, options.startDate, options.endDate])

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchStats()
    }
  }, [fetchStats, options.autoFetch])

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  }
}

export function useDashboardSummary() {
  const { user, isUsingMockAuth } = useAuth()
  const [summary, setSummary] = useState<{
    totalJournalEntries: number
    totalStudyTasks: number
    completedStudyTasks: number
    totalPomodoroSessions: number
    healthMetricsThisWeek: number
    averageStepsThisWeek: number
    averageSleepThisWeek: number
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSummary = useCallback(async () => {
    if (!user || isUsingMockAuth) return

    setLoading(true)
    setError(null)

    const result = await DataService.getDashboardSummary(user.id)
    
    if (result.success && result.data) {
      setSummary(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [user, isUsingMockAuth])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  return {
    summary,
    loading,
    error,
    refetch: fetchSummary
  }
} 