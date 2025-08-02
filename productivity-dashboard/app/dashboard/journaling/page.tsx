"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, XCircle, CalendarDays, Loader2, Info } from "lucide-react"
import { saveJournalEntry } from "@/actions/journal"
import { useProtectedRoute } from "@/hooks/use-auth-guard"
import { useJournalEntries } from "@/hooks/use-data"
import { JournalEntryCard, LoadingSpinner, ErrorDisplay, EmptyState } from "@/components/dashboard/data-display"
import type { JournalEntry } from "@/lib/types"

export default function JournalingPage() {
  const { user, isUsingMockAuth } = useProtectedRoute()
  const { entries, loading, error, refetch } = useJournalEntries({ limit: 10 })
  
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0])
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setStatus(null)

    if (!content.trim()) {
      setStatus({ type: "error", message: "Journal content cannot be empty." })
      setSubmitting(false)
      return
    }

    const formData = new FormData()
    formData.append("title", title)
    formData.append("content", content)
    formData.append("entryDate", entryDate)

    if (isUsingMockAuth) {
      // Mock data for demo mode
      const newMockEntry: JournalEntry = {
        id: `mock-journal-${Date.now()}`,
        user_id: "mock-user",
        title: title || null,
        content: content,
        entry_date: entryDate,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setStatus({ type: "success", message: "Journal entry saved (demo mode)." })
      setTitle("")
      setContent("")
      setEntryDate(new Date().toISOString().split("T")[0])
    } else {
      const result = await saveJournalEntry(formData)

      if (result.success && result.data) {
        setStatus({ type: "success", message: result.message })
        setTitle("")
        setContent("")
        setEntryDate(new Date().toISOString().split("T")[0])
        // Refetch entries to show the new one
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
        <h1 className="text-3xl font-bold tracking-tight">Journaling</h1>
        <p className="text-muted-foreground">Capture your thoughts and reflections daily.</p>
      </div>

      {isUsingMockAuth && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Demo Mode:</strong> Journal entries are simulated and not saved to a real database.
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
            <CardTitle>New Journal Entry</CardTitle>
            <CardDescription>Write down your thoughts for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title (Optional)</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Morning Reflections, Project Update"
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your journal entry here..."
                  rows={10}
                  required
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entryDate">Date</Label>
                <Input
                  id="entryDate"
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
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
                  "Save Entry"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Calendar View</CardTitle>
            <CardDescription>Select a date to view past entries.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            {/* Placeholder for a calendar component */}
            <div className="w-full max-w-xs rounded-md border p-4 text-center">
              <CalendarDays className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Calendar integration coming soon!</p>
              <p className="text-xs text-muted-foreground mt-1">
                (Consider using `react-day-picker` or `react-calendar`)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
          <CardDescription>Your latest journal entries.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <LoadingSpinner message="Loading journal entries..." />
          ) : error ? (
            <ErrorDisplay error={error} onRetry={refetch} />
          ) : entries.length === 0 ? (
            <EmptyState
              title="No journal entries yet"
              description="Start writing your first journal entry to see it here."
            />
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  onView={() => {
                    // TODO: Implement view/edit modal
                    console.log("View entry:", entry.id)
                  }}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
