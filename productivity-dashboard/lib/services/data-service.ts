import { createClient } from "@/lib/supabase/client"
import type { 
  JournalEntry, 
  StudyTask, 
  HealthMetric, 
  PomodoroSession, 
  ProductivityStats,
  ApiResponse 
} from "@/lib/types"

export class DataService {
  private static supabase = createClient()

  // Journal Entries
  static async getJournalEntries(userId: string, limit?: number): Promise<ApiResponse<JournalEntry[]>> {
    try {
      const { data, error } = await this.supabase
        .from("journal_entries")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit || 10)

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Journal entries fetched successfully", data: data as JournalEntry[] }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch journal entries" }
    }
  }

  static async getJournalEntryById(entryId: string, userId: string): Promise<ApiResponse<JournalEntry>> {
    try {
      const { data, error } = await this.supabase
        .from("journal_entries")
        .select("*")
        .eq("id", entryId)
        .eq("user_id", userId)
        .single()

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Journal entry fetched successfully", data: data as JournalEntry }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch journal entry" }
    }
  }

  // Study Tasks
  static async getStudyTasks(userId: string, status?: string): Promise<ApiResponse<StudyTask[]>> {
    try {
      let query = this.supabase
        .from("study_tasks")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (status) {
        query = query.eq("status", status)
      }

      const { data, error } = await query

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Study tasks fetched successfully", data: data as StudyTask[] }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch study tasks" }
    }
  }

  static async getStudyTaskById(taskId: string, userId: string): Promise<ApiResponse<StudyTask>> {
    try {
      const { data, error } = await this.supabase
        .from("study_tasks")
        .select("*")
        .eq("id", taskId)
        .eq("user_id", userId)
        .single()

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Study task fetched successfully", data: data as StudyTask }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch study task" }
    }
  }

  // Health Metrics
  static async getHealthMetrics(userId: string, startDate?: string, endDate?: string): Promise<ApiResponse<HealthMetric[]>> {
    try {
      let query = this.supabase
        .from("health_metrics")
        .select("*")
        .eq("user_id", userId)
        .order("metric_date", { ascending: false })

      if (startDate) {
        query = query.gte("metric_date", startDate)
      }
      if (endDate) {
        query = query.lte("metric_date", endDate)
      }

      const { data, error } = await query

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Health metrics fetched successfully", data: data as HealthMetric[] }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch health metrics" }
    }
  }

  static async getHealthMetricByDate(userId: string, date: string): Promise<ApiResponse<HealthMetric>> {
    try {
      const { data, error } = await this.supabase
        .from("health_metrics")
        .select("*")
        .eq("user_id", userId)
        .eq("metric_date", date)
        .single()

      if (error && error.code !== "PGRST116") {
        return { success: false, message: error.message }
      }

      return { 
        success: true, 
        message: data ? "Health metric fetched successfully" : "No health metric found for this date",
        data: data as HealthMetric | null
      }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch health metric" }
    }
  }

  // Pomodoro Sessions
  static async getPomodoroSessions(userId: string, startDate?: string, endDate?: string): Promise<ApiResponse<PomodoroSession[]>> {
    try {
      let query = this.supabase
        .from("pomodoro_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("session_date", { ascending: false })

      if (startDate) {
        query = query.gte("session_date", startDate)
      }
      if (endDate) {
        query = query.lte("session_date", endDate)
      }

      const { data, error } = await query

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Pomodoro sessions fetched successfully", data: data as PomodoroSession[] }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch pomodoro sessions" }
    }
  }

  // Productivity Stats
  static async getProductivityStats(userId: string, startDate?: string, endDate?: string): Promise<ApiResponse<ProductivityStats[]>> {
    try {
      let query = this.supabase
        .from("productivity_stats")
        .select("*")
        .eq("user_id", userId)
        .order("date", { ascending: false })

      if (startDate) {
        query = query.gte("date", startDate)
      }
      if (endDate) {
        query = query.lte("date", endDate)
      }

      const { data, error } = await query

      if (error) {
        return { success: false, message: error.message }
      }

      return { success: true, message: "Productivity stats fetched successfully", data: data as ProductivityStats[] }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch productivity stats" }
    }
  }

  static async getProductivityStatsByDate(userId: string, date: string): Promise<ApiResponse<ProductivityStats>> {
    try {
      const { data, error } = await this.supabase
        .from("productivity_stats")
        .select("*")
        .eq("user_id", userId)
        .eq("date", date)
        .single()

      if (error && error.code !== "PGRST116") {
        return { success: false, message: error.message }
      }

      return { 
        success: true, 
        message: data ? "Productivity stats fetched successfully" : "No productivity stats found for this date",
        data: data as ProductivityStats | null
      }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch productivity stats" }
    }
  }

  // Dashboard Summary
  static async getDashboardSummary(userId: string): Promise<ApiResponse<{
    totalJournalEntries: number
    totalStudyTasks: number
    completedStudyTasks: number
    totalPomodoroSessions: number
    healthMetricsThisWeek: number
    averageStepsThisWeek: number
    averageSleepThisWeek: number
  }>> {
    try {
      // Get counts for different features
      const [journalCount, studyTasks, healthMetrics, pomodoroSessions] = await Promise.all([
        this.supabase.from("journal_entries").select("id", { count: "exact" }).eq("user_id", userId),
        this.supabase.from("study_tasks").select("id, status").eq("user_id", userId),
        this.supabase.from("health_metrics").select("steps, sleep_hours").eq("user_id", userId).gte("metric_date", this.getWeekStartDate()),
        this.supabase.from("pomodoro_sessions").select("sessions_completed").eq("user_id", userId).gte("session_date", this.getWeekStartDate())
      ])

      const completedStudyTasks = studyTasks.data?.filter(task => task.status === "completed").length || 0
      const totalStudyTasks = studyTasks.data?.length || 0
      const totalPomodoroSessions = pomodoroSessions.data?.reduce((sum, session) => sum + session.sessions_completed, 0) || 0
      const healthMetricsThisWeek = healthMetrics.data?.length || 0
      const averageStepsThisWeek = healthMetrics.data?.length > 0 
        ? Math.round(healthMetrics.data.reduce((sum, metric) => sum + metric.steps, 0) / healthMetrics.data.length)
        : 0
      const averageSleepThisWeek = healthMetrics.data?.length > 0
        ? Math.round((healthMetrics.data.reduce((sum, metric) => sum + metric.sleep_hours, 0) / healthMetrics.data.length) * 10) / 10
        : 0

      return {
        success: true,
        message: "Dashboard summary fetched successfully",
        data: {
          totalJournalEntries: journalCount.count || 0,
          totalStudyTasks,
          completedStudyTasks,
          totalPomodoroSessions,
          healthMetricsThisWeek,
          averageStepsThisWeek,
          averageSleepThisWeek
        }
      }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to fetch dashboard summary" }
    }
  }

  private static getWeekStartDate(): string {
    const now = new Date()
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))
    return startOfWeek.toISOString().split('T')[0]
  }
} 