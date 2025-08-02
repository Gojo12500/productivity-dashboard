"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function incrementPomodoroSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  const today = new Date().toISOString().split("T")[0]

  try {
    // Get existing session for today
    const { data: existingSession, error: fetchError } = await supabase
      .from("pomodoro_sessions")
      .select("sessions_completed, total_focus_time")
      .eq("user_id", user.id)
      .eq("session_date", today)
      .single()

    if (fetchError && fetchError.code !== "PGRST116") {
      // PGRST116 means no rows found
      console.error("Error fetching pomodoro session:", fetchError)
      return { success: false, message: fetchError.message }
    }

    const currentSessions = existingSession?.sessions_completed || 0
    const currentFocusTime = existingSession?.total_focus_time || 0
    const newSessions = currentSessions + 1
    const newFocusTime = currentFocusTime + 25 // 25 minutes per pomodoro session

    // Upsert the session data
    const { data, error: upsertError } = await supabase
      .from("pomodoro_sessions")
      .upsert(
        {
          user_id: user.id,
          session_date: today,
          sessions_completed: newSessions,
          total_focus_time: newFocusTime,
        },
        { onConflict: "user_id,session_date" }
      )
      .select()
      .single()

    if (upsertError) {
      console.error("Error updating pomodoro session:", upsertError)
      return { success: false, message: upsertError.message }
    }

    revalidatePath("/dashboard/pomodoro")
    revalidatePath("/dashboard") // Revalidate dashboard to show updated stats
    return { success: true, message: "Pomodoro session recorded!", data }
  } catch (err: any) {
    console.error("Unexpected error in incrementPomodoroSession:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}

export async function getPomodoroStats(userId: string, startDate?: string, endDate?: string) {
  const supabase = await createClient()
  
  try {
    let query = supabase
      .from("pomodoro_sessions")
      .select("session_date, sessions_completed, total_focus_time")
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

    const totalSessions = data?.reduce((sum, session) => sum + session.sessions_completed, 0) || 0
    const totalFocusTime = data?.reduce((sum, session) => sum + session.total_focus_time, 0) || 0
    const averageSessionsPerDay = data?.length > 0 ? (totalSessions / data.length) : 0

    return {
      success: true,
      data: {
        sessions: data || [],
        totalSessions,
        totalFocusTime,
        averageSessionsPerDay: Math.round(averageSessionsPerDay * 10) / 10
      }
    }
  } catch (err: any) {
    return { success: false, message: err.message || "Failed to fetch pomodoro stats" }
  }
}
