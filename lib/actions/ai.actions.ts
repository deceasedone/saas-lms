"use server"

import { auth } from "@clerk/nextjs/server"
import { APICallError, generateText, Output } from "ai"
import { google, type GoogleLanguageModelOptions } from "@ai-sdk/google"
import { z } from "zod"
import { BACKUP_STUDY_MODEL, STUDY_MODEL, STUDY_TIMEOUT_MS } from "@/constants/ai-models"
import type { QuizQuestion } from "@/lib/quiz"
import { studyRequestSchema } from "@/lib/validation"

type Failure = { ok: false; error: string }
type NotesResult = { ok: true; notes: string } | Failure
type QuizResult = { ok: true; quiz: QuizQuestion[] } | Failure

const settingsFor = (modelId: string) => ({
  model: google(modelId),
  // The model's thinking counts towards this limit, so leave room for both.
  maxOutputTokens: 16_000,
  providerOptions: {
    google: { thinkingConfig: { thinkingLevel: "low" } } satisfies GoogleLanguageModelOptions,
  },
  // Gemini sometimes accepts a request and never answers it.
  abortSignal: AbortSignal.timeout(STUDY_TIMEOUT_MS),
  // The backup model is the retry.
  maxRetries: 0,
})

const isTimeout = (error: unknown) =>
  error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")

/** False when another model would fail the same way, such as a refused key. */
const isWorthAnotherModel = (error: unknown) => {
  if (isTimeout(error)) return true
  if (!APICallError.isInstance(error)) return false

  const status = error.statusCode
  return status === undefined || [404, 408, 429].includes(status) || status >= 500
}

const askModel = async <T>(ask: (settings: ReturnType<typeof settingsFor>) => Promise<T>): Promise<T> => {
  try {
    return await ask(settingsFor(STUDY_MODEL))
  } catch (error) {
    if (!isWorthAnotherModel(error)) throw error
    console.error(`${STUDY_MODEL} failed, trying ${BACKUP_STUDY_MODEL}:`, error)
    return ask(settingsFor(BACKUP_STUDY_MODEL))
  }
}

const questionSchema = z.object({
  question: z.string().describe("The multiple-choice question."),
  options: z.array(z.string()).length(4).describe("An array of exactly 4 possible answers."),
  correctAnswer: z.number().int().min(0).max(3).describe("The 0-based index of the correct answer in the options array."),
})

/** Returns the checked request, or the reason it must not be sent to the AI. */
const checkRequest = async (transcript: string, subject: string, topic: string) => {
  const { userId } = await auth()
  if (!userId) return { ok: false as const, error: "Please sign in to use this." }

  const parsed = studyRequestSchema.safeParse({ transcript, subject, topic })
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0].message }
  }
  return { ok: true as const, ...parsed.data }
}

/** Logs the details and returns a message that is safe to show. */
const toFailure = (error: unknown, fallback: string): Failure => {
  console.error("AI request failed:", error)

  if (isTimeout(error)) {
    return { ok: false, error: "The AI service is taking too long to answer. Please try again in a few minutes." }
  }
  if (APICallError.isInstance(error) && error.statusCode === 429) {
    return { ok: false, error: "The AI service is over its limit right now. Please try again later." }
  }
  return { ok: false, error: fallback }
}

const introduction = (transcript: string, subject: string, topic: string) =>
  `You are an expert educator specializing in ${subject}, particularly knowledgeable about ${topic}. Below is a transcript of a learning session between an AI tutor and a student on this topic.

${transcript}`

export async function generateNotesFromTranscript(
  transcript: string,
  subject: string,
  topic: string
): Promise<NotesResult> {
  const request = await checkRequest(transcript, subject, topic)
  if (!request.ok) return request

  const fallback = "We couldn't create your notes. Please try again."
  try {
    const { text } = await askModel((settings) => generateText({
      ...settings,
      prompt: `${introduction(request.transcript, request.subject, request.topic)}

Create comprehensive, well-structured study notes based on this conversation. Format the notes with:

1. A clear title
2. Section headings (using # for main headings, ## for subheadings)
3. Bullet points for key concepts (using - for bullets)
4. Numbered lists for sequential processes or steps (using 1., 2., etc.)
5. Important definitions, formulas, or concepts highlighted
6. A brief summary at the end

Make the notes concise but thorough, focusing on the most important concepts discussed in the session. Organize the information logically and ensure it would be useful for a student reviewing this material later.`,
    }))

    if (!text.trim()) return toFailure(new Error("The model returned no text"), fallback)
    return { ok: true, notes: text }
  } catch (error) {
    return toFailure(error, fallback)
  }
}

export async function generateQuizFromTranscript(
  transcript: string,
  subject: string,
  topic: string
): Promise<QuizResult> {
  const request = await checkRequest(transcript, subject, topic)
  if (!request.ok) return request

  try {
    const { output } = await askModel((settings) => generateText({
      ...settings,
      output: Output.array({ element: questionSchema, minItems: 1, maxItems: 10 }),
      prompt: `${introduction(request.transcript, request.subject, request.topic)}

Create a quiz with 10 multiple-choice questions based on the content of this learning session. Ensure the questions test understanding rather than just recall, and cover the most important concepts from the session. Make sure the incorrect options are plausible but clearly wrong to someone who understood the material.`,
    }))

    return { ok: true, quiz: output }
  } catch (error) {
    return toFailure(error, "We couldn't create your quiz. Please try again.")
  }
}
