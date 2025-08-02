import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const token_hash = searchParams.get("token_hash")
  const type = searchParams.get("type")
  const next = searchParams.get("next") ?? "/dashboard"

  console.log("Email confirmation attempt:", { token_hash, type, next })

  if (token_hash && type) {
    const supabase = await createClient()

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        type: type as any,
        token_hash,
      })

      console.log("Email verification result:", { data, error })

      if (!error && data.user) {
        console.log("Email confirmed successfully, redirecting to dashboard")

        // Create the redirect URL
        const redirectUrl = new URL("/dashboard", origin)

        // Add a success parameter to show confirmation message
        redirectUrl.searchParams.set("confirmed", "true")

        return NextResponse.redirect(redirectUrl)
      }
    } catch (err) {
      console.error("Error during email confirmation:", err)
    }
  }

  // Return the user to an error page with some instructions
  console.log("Email confirmation failed, redirecting to error page")
  const errorUrl = new URL("/auth/error", origin)
  return NextResponse.redirect(errorUrl)
}
