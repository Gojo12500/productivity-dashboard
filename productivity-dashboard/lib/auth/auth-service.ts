import { createClient as createSupabaseClient } from "@/lib/supabase/client"
import { MockAuthService } from "./mock-auth"
import { SupabaseAuthAdapter, type AuthAdapter } from "./auth-adapter"

// Check if Supabase is properly configured
function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return !!(url && key && url !== "your-supabase-url" && key !== "your-supabase-anon-key")
}

// Create a unified auth service
export function createAuthService(): AuthAdapter {
  if (isSupabaseConfigured()) {
    try {
      console.log("Using Supabase authentication")
      const supabaseClient = createSupabaseClient()
      return new SupabaseAuthAdapter(supabaseClient)
    } catch (error) {
      console.warn("Failed to create Supabase client, falling back to mock auth:", error)
      return new MockAuthService() as AuthAdapter
    }
  } else {
    console.log("Using mock authentication for preview/development")
    return new MockAuthService() as AuthAdapter
  }
}

export const authService = createAuthService()
