import React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, AlertCircle, CheckCircle, XCircle, Info } from "lucide-react"
import type { JournalEntry, StudyTask, HealthMetric } from "@/lib/types"

// Loading Component
export function LoadingSpinner({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  )
}

// Error Component
export function ErrorDisplay({ 
  error, 
  onRetry 
}: { 
  error: string
  onRetry?: () => void 
}) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{error}</span>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}

// Empty State Component
export function EmptyState({ 
  title, 
  description, 
  action 
}: { 
  title: string
  description: string
  action?: React.ReactNode 
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="rounded-full bg-muted p-3 mb-4">
        <Info className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-4 max-w-sm">{description}</p>
      {action}
    </div>
  )
}

// Journal Entry Card
export function JournalEntryCard({ 
  entry, 
  onView 
}: { 
  entry: JournalEntry
  onView?: () => void 
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-1">
              {entry.title || "Untitled Entry"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {new Date(entry.entry_date).toLocaleDateString()}
            </p>
          </div>
          {onView && (
            <Button variant="ghost" size="sm" onClick={onView}>
              View
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3">
          {entry.content}
        </p>
      </CardContent>
    </Card>
  )
}

// Study Task Card
export function StudyTaskCard({ 
  task, 
  onStatusChange, 
  onDelete 
}: { 
  task: StudyTask
  onStatusChange?: (taskId: string, newStatus: string) => void
  onDelete?: (taskId: string) => void 
}) {
  const isCompleted = task.status === "completed"
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !isCompleted

  return (
    <Card className={`hover:shadow-md transition-shadow ${isCompleted ? 'bg-muted/30' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className={`text-lg font-semibold ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                {task.title}
              </h3>
              <Badge variant={isCompleted ? "secondary" : isOverdue ? "destructive" : "default"}>
                {task.status}
              </Badge>
            </div>
            {task.description && (
              <p className={`text-sm text-muted-foreground mb-2 ${isCompleted ? 'line-through' : ''}`}>
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {task.subject && <Badge variant="outline">{task.subject}</Badge>}
              {task.due_date && (
                <span className={isOverdue ? 'text-red-500 font-medium' : ''}>
                  Due: {new Date(task.due_date).toLocaleDateString()}
                </span>
              )}
              {isCompleted && task.completed_at && (
                <span>Completed: {new Date(task.completed_at).toLocaleDateString()}</span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {onStatusChange && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStatusChange(task.id, task.status)}
              >
                {isCompleted ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(task.id)}
                className="text-red-500 hover:text-red-700"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Health Metric Card
export function HealthMetricCard({ 
  metric 
}: { 
  metric: HealthMetric 
}) {
  const getStepsColor = (steps: number) => {
    if (steps >= 10000) return "text-green-600"
    if (steps >= 7500) return "text-yellow-600"
    return "text-red-600"
  }

  const getSleepColor = (hours: number) => {
    if (hours >= 7 && hours <= 9) return "text-green-600"
    if (hours >= 6 && hours < 7) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">
            {new Date(metric.metric_date).toLocaleDateString()}
          </h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Steps</span>
            <span className={`font-semibold ${getStepsColor(metric.steps)}`}>
              {metric.steps.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Water Intake</span>
            <span className="font-semibold text-cyan-600">
              {metric.water_intake_ml} ml
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Sleep</span>
            <span className={`font-semibold ${getSleepColor(metric.sleep_hours)}`}>
              {metric.sleep_hours} hours
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Data List Component
export function DataList<T>({ 
  data, 
  loading, 
  error, 
  onRetry, 
  emptyMessage, 
  renderItem 
}: { 
  data: T[]
  loading: boolean
  error: string | null
  onRetry?: () => void
  emptyMessage: string
  renderItem: (item: T, index: number) => React.ReactNode 
}) {
  if (loading) {
    return <LoadingSpinner />
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={onRetry} />
  }

  if (data.length === 0) {
    return <EmptyState title="No data found" description={emptyMessage} />
  }

  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <div key={index}>
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  )
}

// Stats Card Component
export function StatsCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend 
}: { 
  title: string
  value: string | number
  description?: string
  icon?: React.ComponentType<{ className?: string }>
  trend?: { value: number; isPositive: boolean }
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <span className={`text-xs ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
                <span className="text-xs text-muted-foreground">from last week</span>
              </div>
            )}
          </div>
          {Icon && <Icon className="h-8 w-8 text-muted-foreground" />}
        </div>
      </CardContent>
    </Card>
  )
} 