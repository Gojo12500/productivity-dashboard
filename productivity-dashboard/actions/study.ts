"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function addStudyTask(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const subject = formData.get("subject") as string
  const dueDate = formData.get("dueDate") as string

  if (!title.trim()) {
    return { success: false, message: "Task title cannot be empty." }
  }

  try {
    const { data, error } = await supabase
      .from("study_tasks")
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description || null,
        subject: subject || null,
        due_date: dueDate || null,
        status: "pending",
      })
      .select()
      .single()

    if (error) {
      console.error("Error adding study task:", error)
      return { success: false, message: error.message }
    }

    revalidatePath("/dashboard/study")
    return { success: true, message: "Study task added successfully!", data }
  } catch (err: any) {
    console.error("Unexpected error in addStudyTask:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}

export async function updateStudyTaskStatus(taskId: string, status: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  try {
    const updateData: { status: string; completed_at?: string } = { status }
    if (status === "completed") {
      updateData.completed_at = new Date().toISOString()
    } else {
      updateData.completed_at = null as any // Clear completed_at if not completed
    }

    const { data, error } = await supabase
      .from("study_tasks")
      .update(updateData)
      .eq("id", taskId)
      .eq("user_id", user.id) // Ensure user owns the task
      .select()
      .single()

    if (error) {
      console.error("Error updating study task status:", error)
      return { success: false, message: error.message }
    }

    revalidatePath("/dashboard/study")
    return { success: true, message: "Study task updated successfully!", data }
  } catch (err: any) {
    console.error("Unexpected error in updateStudyTaskStatus:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}

export async function deleteStudyTask(taskId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  try {
    const { error } = await supabase.from("study_tasks").delete().eq("id", taskId).eq("user_id", user.id) // Ensure user owns the task

    if (error) {
      console.error("Error deleting study task:", error)
      return { success: false, message: error.message }
    }

    revalidatePath("/dashboard/study")
    return { success: true, message: "Study task deleted successfully!" }
  } catch (err: any) {
    console.error("Unexpected error in deleteStudyTask:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}
