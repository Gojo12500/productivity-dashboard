"use server"

import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function generateAIResponse(prompt: string, apiKey: string) {
  if (!apiKey) {
    return { success: false, message: "AI API Key is required." }
  }

  if (!prompt.trim()) {
    return { success: false, message: "Prompt cannot be empty." }
  }

  try {
    const { text } = await generateText({
      model: openai("gpt-4o", { apiKey }), // Use the provided API key
      prompt: prompt,
      system: "You are a helpful and knowledgeable AI tutor. Provide concise and clear explanations.",
    })

    return { success: true, message: "AI response generated successfully.", data: text }
  } catch (error: any) {
    console.error("Error generating AI response:", error)
    // Check for common API key errors
    if (error.message.includes("Incorrect API key provided")) {
      return { success: false, message: "Invalid API Key. Please check your key and try again." }
    }
    return { success: false, message: error.message || "An unexpected error occurred while generating response." }
  }
}
