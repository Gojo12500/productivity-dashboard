"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function DebugPage() {
  const [connectionStatus, setConnectionStatus] = useState<string>("Testing...")
  const [envVars, setEnvVars] = useState<any>({})
  const supabase = createClient()

  useEffect(() => {
    testConnection()
    checkEnvVars()
  }, [])

  const testConnection = async () => {
    try {
      const { data, error } = await supabase.from("profiles").select("count").limit(1)
      if (error) {
        setConnectionStatus(`Error: ${error.message}`)
      } else {
        setConnectionStatus("✅ Connection successful")
      }
    } catch (err) {
      setConnectionStatus(`❌ Connection failed: ${err}`)
    }
  }

  const checkEnvVars = () => {
    setEnvVars({
      SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? "✅ Set" : "❌ Missing",
      SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✅ Set" : "❌ Missing",
    })
  }

  const testSignUp = async () => {
    try {
      const testEmail = `test-${Date.now()}@example.com`
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: "testpassword123",
        options: {
          data: {
            full_name: "Test User",
          },
        },
      })

      console.log("Test signup result:", { data, error })
      alert(`Test signup result: ${error ? error.message : "Success!"}`)
    } catch (err) {
      console.error("Test signup error:", err)
      alert(`Test signup error: ${err}`)
    }
  }

  const testEmailConfirmation = async () => {
    try {
      const { data, error } = await supabase.auth.resend({
        type: "signup",
        email: "test@example.com",
      })

      console.log("Test email confirmation result:", { data, error })
      alert(`Test email confirmation result: ${error ? error.message : "Success!"}`)
    } catch (err) {
      console.error("Test email confirmation error:", err)
      alert(`Test email confirmation error: ${err}`)
    }
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Supabase Debug Page</h1>

        <Card>
          <CardHeader>
            <CardTitle>Environment Variables</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p>NEXT_PUBLIC_SUPABASE_URL: {envVars.SUPABASE_URL}</p>
              <p>NEXT_PUBLIC_SUPABASE_ANON_KEY: {envVars.SUPABASE_ANON_KEY}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Database Connection</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{connectionStatus}</p>
            <Button onClick={testConnection} className="mt-2">
              Test Connection
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Authentication Test</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={testSignUp}>Test Sign Up</Button>
            <Button onClick={testEmailConfirmation} className="mt-2">
              Test Email Confirmation
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
