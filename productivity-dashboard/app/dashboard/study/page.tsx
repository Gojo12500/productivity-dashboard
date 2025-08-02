"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Plus, CheckCircle, XCircle, Loader2, Info } from "lucide-react"
import { addStudyTask, updateStudyTaskStatus, deleteStudyTask } from "@/actions/study"
import { useProtectedRoute } from "@/hooks/use-auth-guard"
import { useStudyTasks } from "@/hooks/use-data"
import { StudyTaskCard, LoadingSpinner, ErrorDisplay, EmptyState } from "@/components/dashboard/data-display"
import type { StudyTask } from "@/lib/types"

export default function StudyTrackerPage() {
  const { user, isUsingMockAuth } = useProtectedRoute()
  const { tasks, loading, error, refetch } = useStudyTasks()
  
  const [newTask, setNewTask] = useState({ title: "", description: "", subject: "", dueDate: "" })
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setStatus(null)

    if (!newTask.title.trim()) {
      setStatus({ type: "error", message: "Task title cannot be empty." })
      setSubmitting(false)
      return
    }

    if (isUsingMockAuth) {
      setStatus({ type: "success", message: "Task added (demo mode)." })
    } else {
      const formData = new FormData()
      formData.append("title", newTask.title)
      formData.append("description", newTask.description)
      formData.append("subject", newTask.subject)
      formData.append("dueDate", newTask.dueDate)

      const result = await addStudyTask(formData)
      if (result.success && result.data) {
        setStatus({ type: "success", message: result.message })
        // Refetch tasks to show the new one
        refetch()
      } else {
        setStatus({ type: "error", message: result.message })
      }
    }

    setNewTask({ title: "", description: "", subject: "", dueDate: "" })
    setSubmitting(false)
  }

  const handleStatusChange = async (taskId: string, currentStatus: string) => {
    setSubmitting(true)
    setStatus(null)
    const newStatus = currentStatus === "completed" ? "pending" : "completed"

    if (isUsingMockAuth) {
      setStatus({ type: "success", message: "Task status updated (demo mode)." })
    } else {
      const result = await updateStudyTaskStatus(taskId, newStatus)
      if (result.success) {
        setStatus({ type: "success", message: result.message })
        // Refetch tasks to show updated status
        refetch()
      } else {
        setStatus({ type: "error", message: result.message })
      }
    }
    setSubmitting(false)
  }

  const handleDeleteTask = async (taskId: string) => {
    setSubmitting(true)
    setStatus(null)

    if (isUsingMockAuth) {
      setStatus({ type: "success", message: "Task deleted (demo mode)." })
    } else {
      const result = await deleteStudyTask(taskId)
      if (result.success) {
        setStatus({ type: "success", message: result.message })
        // Refetch tasks to remove the deleted one
        refetch()
      } else {
        setStatus({ type: "error", message: result.message })
      }
    }
    setSubmitting(false)
  }

  const pendingTasks = tasks.filter((task) => task.status !== "completed")
  const completedTasks = tasks.filter((task) => task.status === "completed")
  const totalTasks = tasks.length
  const completedCount = completedTasks.length
  const progressValue = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0

  if (!user && !isUsingMockAuth) {
    return <LoadingSpinner message="Checking authentication..." />
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Study Tracker</h1>
        <p className="text-muted-foreground">Organize your study tasks and track your progress.</p>
      </div>

      {isUsingMockAuth && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Demo Mode:</strong> Study tasks are simulated and not saved to a real database.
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

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Add New Study Task</CardTitle>
            <CardDescription>Plan your next study session.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g., Finish Math Homework"
                  required
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Add more details about the task..."
                  rows={3}
                  disabled={submitting}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject (Optional)</Label>
                  <Input
                    id="subject"
                    value={newTask.subject}
                    onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                    placeholder="e.g., Physics, History"
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date (Optional)</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    disabled={submitting}
                  />
                </div>
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Task
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Study Progress</CardTitle>
            <CardDescription>Overview of your tasks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Tasks Completed</span>
              <span className="text-lg font-bold">
                {completedCount} / {totalTasks}
              </span>
            </div>
            <Progress value={progressValue} className="h-3" />
            <div className="text-sm text-muted-foreground">
              {totalTasks === 0
                ? "No tasks yet. Add one to get started!"
                : `You've completed ${progressValue.toFixed(0)}% of your tasks.`}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Study Tasks</CardTitle>
          <CardDescription>Manage your pending and completed tasks.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <LoadingSpinner message="Loading study tasks..." />
          ) : error ? (
            <ErrorDisplay error={error} onRetry={refetch} />
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No study tasks yet"
              description="Use the form above to add your first study task!"
            />
          ) : (
            <div className="space-y-4">
              {pendingTasks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Pending Tasks ({pendingTasks.length})</h3>
                  {pendingTasks.map((task) => (
                    <StudyTaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}

              {completedTasks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Completed Tasks ({completedTasks.length})</h3>
                  {completedTasks.map((task) => (
                    <StudyTaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
