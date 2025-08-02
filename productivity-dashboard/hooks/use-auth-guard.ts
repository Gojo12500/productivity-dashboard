import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth/auth-context"

interface UseAuthGuardOptions {
  redirectTo?: string
  requireAuth?: boolean
  requireGuest?: boolean
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const { user, loading, isUsingMockAuth } = useAuth()
  const router = useRouter()
  const { redirectTo = "/login", requireAuth = true, requireGuest = false } = options

  useEffect(() => {
    // Don't redirect while loading
    if (loading) return

    // If we're in mock auth mode, allow access
    if (isUsingMockAuth) return

    // Require authentication (default behavior)
    if (requireAuth && !user) {
      router.push(redirectTo)
      return
    }

    // Require guest (for login/signup pages)
    if (requireGuest && user) {
      router.push("/dashboard")
      return
    }
  }, [user, loading, isUsingMockAuth, requireAuth, requireGuest, redirectTo, router])

  return {
    user,
    loading,
    isUsingMockAuth,
    isAuthenticated: !!user,
    isGuest: !user && !loading
  }
}

// Specific hooks for different page types
export function useProtectedRoute(redirectTo?: string) {
  return useAuthGuard({ requireAuth: true, redirectTo })
}

export function useGuestRoute(redirectTo?: string) {
  return useAuthGuard({ requireGuest: true, redirectTo })
}

export function useOptionalAuth() {
  return useAuthGuard({ requireAuth: false })
} 