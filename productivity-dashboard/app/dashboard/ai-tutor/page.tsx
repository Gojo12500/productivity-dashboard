"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Send, Loader2, Info, KeyRound, MessageSquare, CheckCircle, XCircle } from "lucide-react"
import { generateAIResponse } from "@/actions/ai-tutor"
import { useAuth } from "@/lib/auth/auth-context"

interface ChatMessage {
  id: string
  role: "user" | "ai"
  content: string
}

export default function AITutorPage() {
  const [apiKey, setApiKey] = useState("")
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { isUsingMockAuth } = useAuth()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Load API key from localStorage if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedKey = localStorage.getItem("ai-tutor-api-key")
      if (savedKey) {
        setApiKey(savedKey)
      }
    }
  }, [])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setLoading(true)
    setStatus(null)

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: "user", content: prompt.trim() }
    setMessages((prev) => [...prev, userMessage])
    setPrompt("")

    if (isUsingMockAuth) {
      // Simulate AI response in demo mode
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const mockResponse = `This is a mock AI response for your question: "${userMessage.content}". In a real scenario, I would provide a detailed explanation here.`
      const aiMessage: ChatMessage = { id: `ai-${Date.now()}`, role: "ai", content: mockResponse }
      setMessages((prev) => [...prev, aiMessage])
      setStatus({ type: "success", message: "Mock AI response generated." })
    } else {
      if (!apiKey) {
        setStatus({ type: "error", message: "Please enter your AI API Key to use the AI Tutor." })
        setLoading(false)
        return
      }

      const result = await generateAIResponse(userMessage.content, apiKey)

      if (result.success && result.data) {
        const aiMessage: ChatMessage = { id: `ai-${Date.now()}`, role: "ai", content: result.data }
        setMessages((prev) => [...prev, aiMessage])
        setStatus({ type: "success", message: result.message })
      } else {
        setStatus({ type: "error", message: result.message })
        // Re-add user message if AI failed to respond
        setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id))
      }
    }
    setLoading(false)
  }

  const handleApiKeySave = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ai-tutor-api-key", apiKey.trim())
      setStatus({ type: "success", message: "API Key saved successfully!" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">AI Tutor</h1>
        <p className="text-muted-foreground">Get instant explanations and help with your studies.</p>
      </div>

      {isUsingMockAuth && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Demo Mode:</strong> AI responses are simulated. Connect your own API key for real AI interactions.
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

      <Card>
        <CardHeader>
          <CardTitle>AI API Key Configuration</CardTitle>
          <CardDescription>
            Enter your OpenAI API Key to enable the AI Tutor. You can get one from{" "}
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline"
            >
              OpenAI
            </a>{" "}
            or explore alternatives like{" "}
            <a
              href="https://ai.google.dev/gemini-api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline"
            >
              Google Gemini API
            </a>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiKey">OpenAI API Key</Label>
            <div className="flex gap-2">
              <Input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                disabled={loading || isUsingMockAuth}
              />
              <Button onClick={handleApiKeySave} disabled={loading || isUsingMockAuth || !apiKey.trim()}>
                <KeyRound className="mr-2 h-4 w-4" />
                Save Key
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Tutor Chat</CardTitle>
          <CardDescription>Ask your questions and get help from your AI tutor.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col h-[500px]">
          <div className="flex-1 overflow-y-auto p-4 border rounded-md bg-muted/20 mb-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <MessageSquare className="h-12 w-12 mb-2" />
                <p>Start a conversation with your AI Tutor!</p>
                <p className="text-sm">Type your question below.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-none"
                        : "bg-background text-foreground rounded-bl-none border"
                    }`}
                  >
                    <p className="font-medium">{msg.role === "user" ? "You" : "AI Tutor"}</p>
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask your AI tutor a question..."
              rows={1}
              className="flex-1 resize-none"
              disabled={loading || (!apiKey && !isUsingMockAuth)}
            />
            <Button type="submit" disabled={loading || (!apiKey && !isUsingMockAuth)}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="sr-only">Send Message</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
