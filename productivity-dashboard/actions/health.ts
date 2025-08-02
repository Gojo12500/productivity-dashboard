"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function logHealthMetric(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  const steps = Number.parseInt(formData.get("steps") as string) || 0
  const waterIntakeMl = Number.parseInt(formData.get("waterIntakeMl") as string) || 0
  const sleepHours = Number.parseFloat(formData.get("sleepHours") as string) || 0.0
  const metricDate = (formData.get("metricDate") as string) || new Date().toISOString().split("T")[0]

  try {
    const { data, error } = await supabase.from("health_metrics").upsert(
      {
        user_id: user.id,
        metric_date: metricDate,
        steps,
        water_intake_ml: waterIntakeMl,
        sleep_hours: sleepHours,
      },
      { onConflict: "user_id,metric_date" }, // Upsert based on user_id and metric_date
    )

    if (error) {
      console.error("Error logging health metric:", error)
      return { success: false, message: error.message }
    }

    revalidatePath("/dashboard/health")
    revalidatePath("/dashboard") // Revalidate dashboard to show updated stats
    return { success: true, message: "Health metrics logged successfully!", data }
  } catch (err: any) {
    console.error("Unexpected error in logHealthMetric:", err)
    return { success: false, message: err.message || "An unexpected error occurred." }
  }
}
