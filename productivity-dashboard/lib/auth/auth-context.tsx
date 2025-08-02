"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { authService } from "./auth-service"
import { useRouter } from "next/navigation"

type AuthContextType = {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
  isUsingMockAuth: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOut: async () => {},
  isUsingMockAuth: false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isUsingMockAuth, setIsUsingMockAuth] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Detect if we're using mock auth
    const usingMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    setIsUsingMockAuth(usingMock)

    // Get initial session
    const getInitialSession = async () => {
      try {
        const {
          data: { session },
        } = await authService.getSession()

        console.log("Initial session:", session)
        setUser(session?.user ?? null)
      } catch (error) {
        console.error("Error getting initial session:", error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const {
      data: { subscription },
    } = authService.onAuthStateChange(async (event: string, session: any) => {
      console.log("Auth state change:", event, session)

      setUser(session?.user ?? null)
      setLoading(false)

      // Handle successful sign in
      if (event === "SIGNED_IN" && session?.user) {
        console.log("User signed in, redirecting to dashboard")
        router.push("/dashboard")
        router.refresh()
      }

      // Handle sign out
      if (event === "SIGNED_OUT") {
        console.log("User signed out, redirecting to login")
        router.push("/login")
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  const signOut = async () => {
    try {
      await authService.signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return <AuthContext.Provider value={{ user, loading, signOut, isUsingMockAuth }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
