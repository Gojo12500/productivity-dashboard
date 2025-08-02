import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardContent } from "@/components/dashboard/dashboard-content"

interface DashboardPageProps {
  searchParams: { confirmed?: string }
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  // Fetch user profile and create if it doesn't exist
  let { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // If profile doesn't exist, create it
  if (!profile) {
    const { data: newProfile, error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email!,
        full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
      })
      .select()
      .single()

    if (!profileError) {
      profile = newProfile
    }
  }

  // Fetch or create productivity stats for today
  const today = new Date().toISOString().split("T")[0]
  let { data: stats } = await supabase
    .from("productivity_stats")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .single()

  // If stats don't exist for today, create them
  if (!stats) {
    const { data: newStats, error: statsError } = await supabase
      .from("productivity_stats")
      .insert({
        user_id: user.id,
        date: today,
      })
      .select()
      .single()

    if (!statsError) {
      stats = newStats
    }
  }

  const showConfirmationMessage = searchParams.confirmed === "true"

  return (
    <DashboardContent user={user} profile={profile} stats={stats} showConfirmationMessage={showConfirmationMessage} />
  )
}
