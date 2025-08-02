"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Play, Pause, RotateCcw, CheckCircle, XCircle, Info, Loader2 } from "lucide-react"
import { incrementPomodoroSession } from "@/actions/pomodoro"
import { useAuth } from "@/lib/auth/auth-context"

const POMODORO_DURATION = 25 * 60 // 25 minutes in seconds
const SHORT_BREAK_DURATION = 5 * 60 // 5 minutes in seconds
const LONG_BREAK_DURATION = 15 * 60 // 15 minutes in seconds

type TimerMode = "pomodoro" | "shortBreak" | "longBreak"

export default function PomodoroPage() {
  const [timeRemaining, setTimeRemaining] = useState(POMODORO_DURATION)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<TimerMode>("pomodoro")
  const [pomodoroCount, setPomodoroCount] = useState(0)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [savingSession, setSavingSession] = useState(false)

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const { isUsingMockAuth } = useAuth()

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const startTimer = useCallback(() => {
    if (!isRunning) {
      setIsRunning(true)
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(intervalRef.current!)
            setIsRunning(false)
            handleTimerEnd()
            return 0
          }
          return prevTime - 1
        })
      }, 1000)
    }
  }, [isRunning])

  const pauseTimer = useCallback(() => {
    if (isRunning && intervalRef.current) {
      clearInterval(intervalRef.current)
      setIsRunning(false)
    }
  }, [isRunning])

  const resetTimer = useCallback(() => {
    pauseTimer()
    setPomodoroCount(0)
    setMode("pomodoro")
    setTimeRemaining(POMODORO_DURATION)
    setStatus(null)
  }, [pauseTimer])

  const handleTimerEnd = async () => {
    if (mode === "pomodoro") {
      setPomodoroCount((prevCount) => prevCount + 1)
      setStatus({ type: "success", message: "Pomodoro session completed!" })

      setSavingSession(true)
      const result = await incrementPomodoroSession()
      if (result.success) {
        setStatus({ type: "success", message: "Pomodoro session completed and saved!" })
      } else {
        setStatus({ type: "error", message: `Failed to save session: ${result.message}` })
      }
      setSavingSession(false)

      if ((pomodoroCount + 1) % 4 === 0) {
        setMode("longBreak")
        setTimeRemaining(LONG_BREAK_DURATION)
      } else {
        setMode("shortBreak")
        setTimeRemaining(SHORT_BREAK_DURATION)
      }
    } else {
      setMode("pomodoro")
      setTimeRemaining(POMODORO_DURATION)
      setStatus({ type: "success", message: "Break ended. Time to focus!" })
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const getModeColor = () => {
    switch (mode) {
      case "pomodoro":
        return "text-red-500"
      case "shortBreak":
        return "text-green-500"
      case "longBreak":
        return "text-blue-500"
      default:
        return "text-gray-500"
    }
  }

  const getProgressValue = () => {
    let totalDuration = POMODORO_DURATION
    if (mode === "shortBreak") totalDuration = SHORT_BREAK_DURATION
    if (mode === "longBreak") totalDuration = LONG_BREAK_DURATION
    return ((totalDuration - timeRemaining) / totalDuration) * 100
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Pomodoro Timer</h1>
        <p className="text-muted-foreground">Boost your productivity with focused work intervals.</p>
      </div>

      {isUsingMockAuth && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Demo Mode:</strong> Pomodoro sessions are simulated and not saved to a real database.
          </AlertDescription>
        </Alert>
      )}

      {status && (
        <Alert variant={status.type === "success" ? "default" : "destructive"}>
          {status.type === "success" ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          <AlertTitle>{status.type === "success" ? "Success!" : "Error!"}</AlertTitle>
          <AlertDescription>{status.message}</AlertDescription>
        </Alert>
      )}

      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className={`text-4xl font-bold ${getModeColor()}`}>
            {mode === "pomodoro" ? "Focus Time" : mode === "shortBreak" ? "Short Break" : "Long Break"}
          </CardTitle>
          <CardDescription>Session: {pomodoroCount}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-6 p-6">
          <div className="relative flex items-center justify-center size-48">
            <Progress value={getProgressValue()} className="absolute size-full" indicatorClassName={getModeColor()} />
            <div className="text-6xl font-bold tabular-nums">{formatTime(timeRemaining)}</div>
          </div>
          <div className="flex gap-4">
            <Button onClick={isRunning ? pauseTimer : startTimer} disabled={savingSession}>
              {isRunning ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {isRunning ? "Pause" : "Start"}
            </Button>
            <Button onClick={resetTimer} variant="outline" disabled={savingSession}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
          {savingSession && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving session...
            </div>
          )}
        </CardContent>
      </Card>

      {/* You could add a section here to display recent pomodoro history */}
      <Card>
        <CardHeader>
          <CardTitle>Pomodoro History</CardTitle>
          <CardDescription>Your past focus sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No history to display yet. Start a session!</p>
        </CardContent>
      </Card>
    </div>
  )
}
