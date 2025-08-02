"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function saveJournalEntry(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  const title = formData.get("title") as string
  const content = formData.get("content") as string
  const entryDate = formData.get("entryDate") as string // Optional: for specific date entries

  if (!content.trim()) {
    return { success: false, message: "Journal content cannot be empty." }
  }

  try {
    const { data, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: user.id,
        title: title || null,
        content: content,
        entry_date: entryDate || new Date().toISOString().split("T")[0],
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving journal entry:", error)
      return { success: false, message: error.message }
    }

    // Update productivity stats for journal entries
    const today = new Date().toISOString().split("T")[0]
    const { data: stats, error: statsError } = await supabase
      .from("productivity_stats")
      .select("journal_entries")
      .eq("user_id", user.id)
      .eq("date", today)
      .single()

    if (statsError && statsError.code !== "PGRST116") {
      // PGRST116 means no rows found
      console.error("Error fetching productivity stats:", statsError)
      // Continue without updating stats if there's an error
    }

    const currentEntries = stats?.journal_entries || 0
    const { error: updateStatsError } = await supabase.from("productivity_stats").upsert(
      {
        user_id: user.id,
        date: today,
        journal_entries: currentEntries + 1,
      },
      { onConflict: "user_id,date" },
    )

    if (updateStatsError) {
      console.error("Error updating journal entries stats:", updateStatsError)
    }

    revalidatePath("/dashboard/journaling")
    revalidatePath("/dashboard") // Revalidate dashboard to show updated stats
    return { success: true, message: "Journal entry saved successfully!", data }
  } catch (err: any) {
    console.error("Unexpected error in saveJournalEntry:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}
