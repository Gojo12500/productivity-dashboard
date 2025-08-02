"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, XCircle, Loader2, Info, Footprints, Droplet, Moon } from "lucide-react"
import { logHealthMetric } from "@/actions/health"
import { useProtectedRoute } from "@/hooks/use-auth-guard"
import { useHealthMetricByDate } from "@/hooks/use-data"
import { LoadingSpinner, ErrorDisplay, EmptyState } from "@/components/dashboard/data-display"
import type { HealthMetric } from "@/lib/types"

export default function HealthTrackerPage() {
  const { user, isUsingMockAuth } = useProtectedRoute()
  const [metricDate, setMetricDate] = useState(new Date().toISOString().split("T")[0])
  const { metric, loading, error, refetch } = useHealthMetricByDate(metricDate)
  
  const [metrics, setMetrics] = useState({ steps: 0, waterIntakeMl: 0, sleepHours: 0.0 })
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Update form when metric data changes
  React.useEffect(() => {
    if (metric) {
      setMetrics({
        steps: metric.steps,
        waterIntakeMl: metric.water_intake_ml,
        sleepHours: metric.sleep_hours,
      })
    } else {
      setMetrics({ steps: 0, waterIntakeMl: 0, sleepHours: 0.0 })
    }
  }, [metric])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setStatus(null)

    const formData = new FormData()
    formData.append("steps", metrics.steps.toString())
    formData.append("waterIntakeMl", metrics.waterIntakeMl.toString())
    formData.append("sleepHours", metrics.sleepHours.toString())
    formData.append("metricDate", metricDate)

    if (isUsingMockAuth) {
      setStatus({ type: "success", message: "Health metrics logged (demo mode)." })
    } else {
      const result = await logHealthMetric(formData)
      if (result.success && result.data) {
        setStatus({ type: "success", message: result.message })
        // Refetch the metric to show updated data
        refetch()
      } else {
        setStatus({ type: "error", message: result.message })
      }
    }
    setSubmitting(false)
  }

  if (!user && !isUsingMockAuth) {
    return <LoadingSpinner message="Checking authentication..." />
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Health Tracker</h1>
        <p className="text-muted-foreground">Monitor your daily steps, water intake, and sleep.</p>
      </div>

      {isUsingMockAuth && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Demo Mode:</strong> Health metrics are simulated and not saved to a real database.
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log Daily Metrics</CardTitle>
            <CardDescription>Enter your health data for the selected day.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="metricDate">Date</Label>
                <Input
                  id="metricDate"
                  type="date"
                  value={metricDate}
                  onChange={(e) => setMetricDate(e.target.value)}
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="steps">Steps</Label>
                <Input
                  id="steps"
                  type="number"
                  value={metrics.steps}
                  onChange={(e) => setMetrics({ ...metrics, steps: Number.parseInt(e.target.value) || 0 })}
                  placeholder="e.g., 8000"
                  min="0"
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="waterIntakeMl">Water Intake (ml)</Label>
                <Input
                  id="waterIntakeMl"
                  type="number"
                  value={metrics.waterIntakeMl}
                  onChange={(e) => setMetrics({ ...metrics, waterIntakeMl: Number.parseInt(e.target.value) || 0 })}
                  placeholder="e.g., 2000"
                  min="0"
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sleepHours">Sleep (hours)</Label>
                <Input
                  id="sleepHours"
                  type="number"
                  step="0.1"
                  value={metrics.sleepHours}
                  onChange={(e) => setMetrics({ ...metrics, sleepHours: Number.parseFloat(e.target.value) || 0.0 })}
                  placeholder="e.g., 7.5"
                  min="0"
                  max="24"
                  disabled={submitting}
                />
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Metrics"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Summary</CardTitle>
            <CardDescription>Your health progress for {metricDate}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <LoadingSpinner message="Loading health metrics..." />
            ) : error ? (
              <ErrorDisplay error={error} onRetry={refetch} />
            ) : metric ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Footprints className="h-6 w-6 text-blue-500" />
                  <div>
                    <p className="text-lg font-semibold">{metric.steps} steps</p>
                    <p className="text-sm text-muted-foreground">Goal: 10,000 steps</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Droplet className="h-6 w-6 text-cyan-500" />
                  <div>
                    <p className="text-lg font-semibold">{metric.water_intake_ml} ml water</p>
                    <p className="text-sm text-muted-foreground">Goal: 2,500 ml</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Moon className="h-6 w-6 text-purple-500" />
                  <div>
                    <p className="text-lg font-semibold">{metric.sleep_hours} hours sleep</p>
                    <p className="text-sm text-muted-foreground">Goal: 7-9 hours</p>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="No data for this date"
                description="Log your health metrics for this date to see your progress."
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* You could add a section here for historical data or charts */}
      <Card>
        <CardHeader>
          <CardTitle>Health Trends</CardTitle>
          <CardDescription>Visualize your health data over time.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Historical data and charts coming soon!</p>
        </CardContent>
      </Card>
    </div>
  )
}
