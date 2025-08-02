"use client"

import type { User } from "@supabase/supabase-js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Clock, Target, Heart, TrendingUp, CheckCircle, Flame } from "lucide-react"
import { useEffect, useState } from "react"

interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

interface ProductivityStats {
  id: string
  user_id: string
  date: string
  pomodoro_sessions: number
  study_minutes: number
  journal_entries: number
  health_score: number
  created_at: string
  updated_at: string
}

interface DashboardContentProps {
  user: User
  profile: Profile | null
  stats: ProductivityStats | null
  showConfirmationMessage?: boolean
}

export function DashboardContent({ user, profile, stats, showConfirmationMessage }: DashboardContentProps) {
  const [showConfirmation, setShowConfirmation] = useState(showConfirmationMessage)

  const userName = profile?.full_name || user.email?.split("@")[0] || "User"
  const pomodoroSessions = stats?.pomodoro_sessions || 0
  const studyMinutes = stats?.study_minutes || 0
  const journalEntries = stats?.journal_entries || 0
  const healthScore = stats?.health_score || 0

  // Calculate study streak (mock data for now)
  const studyStreak = 12
  const pomodoroProgress = (pomodoroSessions / 6) * 100

  // Auto-hide confirmation message after 5 seconds
  useEffect(() => {
    if (showConfirmation) {
      const timer = setTimeout(() => {
        setShowConfirmation(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [showConfirmation])

  return (
    <div className="space-y-6">
      {/* Email Confirmation Success Message */}
      {showConfirmation && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Email confirmed!</strong> Your account is now fully activated. Welcome to ProductivityHub!
          </AlertDescription>
        </Alert>
      )}

      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userName}!</h1>
        <p className="text-muted-foreground">{"Here's what's happening with your productivity today."}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Focus</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pomodoroSessions}/6</div>
            <p className="text-xs text-muted-foreground">Pomodoro sessions completed</p>
            <Progress value={pomodoroProgress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studyStreak}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-xs text-green-500">+2 from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Health Score</CardTitle>
            <Heart className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{healthScore}%</div>
            <p className="text-xs text-muted-foreground">Weekly average</p>
            <Progress value={healthScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studyMinutes}m</div>
            <p className="text-xs text-muted-foreground">Today</p>
            <div className="flex items-center mt-2">
              <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-xs text-green-500">On track</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Activity */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your productivity highlights from the past week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                <Clock className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">Completed {pomodoroSessions} Pomodoro sessions</p>
                <p className="text-xs text-muted-foreground">Today</p>
              </div>
              <Badge variant="secondary">Focus</Badge>
            </div>

            {journalEntries > 0 && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                  <BookOpen className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">Added {journalEntries} journal entries</p>
                  <p className="text-xs text-muted-foreground">Today</p>
                </div>
                <Badge variant="secondary">Reflection</Badge>
              </div>
            )}

            {studyMinutes > 0 && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full">
                  <Target className="h-4 w-4 text-purple-600" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">Studied for {studyMinutes} minutes</p>
                  <p className="text-xs text-muted-foreground">Today</p>
                </div>
                <Badge variant="secondary">Study</Badge>
              </div>
            )}

            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8 bg-red-100 rounded-full">
                <Heart className="h-4 w-4 text-red-600" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">Health tracking active</p>
                <p className="text-xs text-muted-foreground">Score: {healthScore}%</p>
              </div>
              <Badge variant="secondary">Health</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your planned activities for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Morning Pages</p>
                <p className="text-xs text-muted-foreground">9:00 AM - 9:30 AM</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Study Session: Physics</p>
                <p className="text-xs text-muted-foreground">10:00 AM - 11:30 AM</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-2 h-2 bg-orange-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Pomodoro: Project Work</p>
                <p className="text-xs text-muted-foreground">2:00 PM - 4:00 PM</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">AI Tutor Session</p>
                <p className="text-xs text-muted-foreground">7:00 PM - 8:00 PM</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-2 h-2 bg-red-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Evening Reflection</p>
                <p className="text-xs text-muted-foreground">9:00 PM - 9:15 PM</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
