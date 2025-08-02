import type { User } from "@supabase/supabase-js"

export interface AuthAdapter {
  signUp(
    email: string,
    password: string,
    options?: { data?: any },
  ): Promise<{
    data: { user: User | null; session: any }
    error: { message: string } | null
  }>

  signIn(
    email: string,
    password: string,
  ): Promise<{
    data: { user: User | null; session: any }
    error: { message: string } | null
  }>

  signOut(): Promise<{ error: any }>

  getUser(): Promise<{
    data: { user: User | null }
    error: any
  }>

  getSession(): Promise<{
    data: { session: any }
    error: any
  }>

  onAuthStateChange(callback: (event: string, session: any) => void): {
    data: {
      subscription: {
        unsubscribe: () => void
      }
    }
  }
}

// Wrapper for Supabase client to match our interface
export class SupabaseAuthAdapter implements AuthAdapter {
  constructor(private client: any) {}

  async signUp(email: string, password: string, options?: { data?: any }) {
    return await this.client.auth.signUp({
      email,
      password,
      options,
    })
  }

  async signIn(email: string, password: string) {
    return await this.client.auth.signInWithPassword({
      email,
      password,
    })
  }

  async signOut() {
    return await this.client.auth.signOut()
  }

  async getUser() {
    return await this.client.auth.getUser()
  }

  async getSession() {
    return await this.client.auth.getSession()
  }

  onAuthStateChange(callback: (event: string, session: any) => void) {
    return this.client.auth.onAuthStateChange(callback)
  }
}
