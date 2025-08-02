import type { User } from "@supabase/supabase-js"
import type { AuthAdapter } from "./auth-adapter"

// Mock user data for preview/development
const MOCK_USER: User = {
  id: "mock-user-123",
  email: "demo@productivityhub.com",
  user_metadata: {
    full_name: "Demo User",
  },
  app_metadata: {},
  aud: "authenticated",
  created_at: new Date().toISOString(),
  role: "authenticated",
  updated_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
  phone_confirmed_at: null,
  confirmation_sent_at: null,
  recovery_sent_at: null,
  email_change_sent_at: null,
  new_email: null,
  invited_at: null,
  action_link: null,
  phone: null,
  factors: null,
  identities: [],
  is_anonymous: false,
}

export class MockAuthService implements AuthAdapter {
  private user: User | null = null
  private listeners: Array<(user: User | null) => void> = []

  constructor() {
    // Check if user is "logged in" via localStorage
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("mock-auth-user")
      if (savedUser) {
        try {
          this.user = JSON.parse(savedUser)
        } catch (error) {
          console.warn("Failed to parse saved user data:", error)
          localStorage.removeItem("mock-auth-user")
        }
      }
    }
  }

  async signUp(email: string, password: string, options?: { data?: any }) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const user = {
      ...MOCK_USER,
      id: `mock-user-${Date.now()}`,
      email,
      user_metadata: {
        full_name: options?.data?.full_name || email.split("@")[0],
      },
    }

    this.user = user
    this.saveUser(user)
    this.notifyListeners()

    return {
      data: {
        user,
        session: {
          access_token: "mock-token",
          refresh_token: "mock-refresh",
          user,
        },
      },
      error: null,
    }
  }

  async signIn(email: string, password: string) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Simple validation
    if (!email || !password) {
      return {
        data: { user: null, session: null },
        error: { message: "Email and password are required" },
      }
    }

    if (password.length < 6) {
      return {
        data: { user: null, session: null },
        error: { message: "Invalid login credentials" },
      }
    }

    const user = {
      ...MOCK_USER,
      email,
      user_metadata: {
        full_name: email.split("@")[0],
      },
    }

    this.user = user
    this.saveUser(user)
    this.notifyListeners()

    return {
      data: {
        user,
        session: {
          access_token: "mock-token",
          refresh_token: "mock-refresh",
          user,
        },
      },
      error: null,
    }
  }

  async signOut() {
    this.user = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("mock-auth-user")
    }
    this.notifyListeners()

    return { error: null }
  }

  async getUser() {
    return {
      data: { user: this.user },
      error: null,
    }
  }

  async getSession() {
    return {
      data: {
        session: this.user
          ? {
              access_token: "mock-token",
              refresh_token: "mock-refresh",
              user: this.user,
            }
          : null,
      },
      error: null,
    }
  }

  onAuthStateChange(callback: (event: string, session: any) => void) {
    const listener = (user: User | null) => {
      callback(user ? "SIGNED_IN" : "SIGNED_OUT", user ? { user } : null)
    }

    this.listeners.push(listener)

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.listeners.indexOf(listener)
            if (index > -1) {
              this.listeners.splice(index, 1)
            }
          },
        },
      },
    }
  }

  private saveUser(user: User) {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("mock-auth-user", JSON.stringify(user))
      } catch (error) {
        console.warn("Failed to save user data:", error)
      }
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => {
      try {
        listener(this.user)
      } catch (error) {
        console.warn("Error in auth state listener:", error)
      }
    })
  }
}
