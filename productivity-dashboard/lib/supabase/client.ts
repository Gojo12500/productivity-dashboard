import { createBrowserClient } from "@supabase/ssr"

let client: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  // Check if environment variables are set
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured")
  }

  if (!client) {
    try {
      client = createBrowserClient(url, key)
    } catch (error) {
      console.error("Failed to create Supabase client:", error)
      throw error
    }
  }
  return client
}
