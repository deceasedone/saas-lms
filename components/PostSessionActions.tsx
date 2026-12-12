"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, BookOpen, HelpCircle, Loader2, CheckCircle } from "lucide-react"
import { generateNotesFromTranscript, generateQuizFromTranscript } from "@/lib/actions/ai.actions"
import { formatTranscript } from "@/lib/session"
import type { QuizQuestion } from "@/lib/quiz"
import NotesModal from "@/components/NotesModal"
import QuizModal from "@/components/QuizModal"

interface PostSessionActionsProps {
  messages: { role: string; content: string }[]
  subject: string
  topic: string
}

const PostSessionActions = ({ messages, subject, topic }: PostSessionActionsProps) => {
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false)
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false)
  const [notes, setNotes] = useState<string | null>(null)
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showNotesModal, setShowNotesModal] = useState(false)
  const [showQuizModal, setShowQuizModal] = useState(false)

  const handleGenerateNotes = async () => {
    setIsGeneratingNotes(true)
    setError(null)
    try {
      const transcript = formatTranscript(messages)
      const result = await generateNotesFromTranscript(transcript, subject, topic)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setNotes(result.notes)
      setShowNotesModal(true)
    } catch (error) {
      console.error("Error generating notes:", error)
      setError("We couldn't create your notes. Please try again.")
    } finally {
      setIsGeneratingNotes(false)
    }
  }

  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true)
    setError(null)
    try {
      const transcript = formatTranscript(messages)
      const result = await generateQuizFromTranscript(transcript, subject, topic)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setQuiz(result.quiz)
      setShowQuizModal(true)
    } catch (error) {
      console.error("Error generating quiz:", error)
      setError("We couldn't create your quiz. Please try again.")
    } finally {
      setIsGeneratingQuiz(false)
    }
  }

  return (
    <>
      <Card className="border-ink/10 py-0 shadow-sm">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 shrink-0 bg-coral rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-ink">Review your lesson</h3>
              <p className="text-ink/75">Turn this conversation into notes or a quiz.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Notes Card */}
            <Card className="border-ink/10 py-0 shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 bg-ocean rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <h4 className="text-lg font-semibold text-ink">Session Notes</h4>
                  </div>
                  <Badge className="bg-ocean text-white border-0">AI-Generated</Badge>
                </div>

                <p className="text-ink/75">
                  Transform your conversation into structured notes for easy review and reference.
                </p>

                <Button
                  onClick={handleGenerateNotes}
                  disabled={isGeneratingNotes || messages.length === 0}
                  className="w-full bg-ocean hover:bg-ocean-dark text-white font-semibold"
                >
                  {isGeneratingNotes ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Notes...
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4 mr-2" />
                      Generate Notes
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Quiz Card */}
            <Card className="border-ink/10 py-0 shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 bg-coral rounded-lg flex items-center justify-center">
                      <HelpCircle className="w-5 h-5 text-white" />
                    </div>
                    <h4 className="text-lg font-semibold text-ink">Practice Quiz</h4>
                  </div>
                  <Badge className="bg-coral text-white border-0">Up to 10 questions</Badge>
                </div>

                <p className="text-ink/75">
                  Test your understanding with a personalized quiz based on your learning session.
                </p>

                <Button
                  onClick={handleGenerateQuiz}
                  disabled={isGeneratingQuiz || messages.length === 0}
                  className="w-full bg-coral hover:bg-coral-dark text-white font-semibold"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Quiz...
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Generate Quiz
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {error && (
            <p role="alert" className="mt-6 text-center font-medium text-coral">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {showNotesModal && notes && (
        <NotesModal notes={notes} subject={subject} topic={topic} onClose={() => setShowNotesModal(false)} />
      )}

      {showQuizModal && quiz && <QuizModal quiz={quiz} topic={topic} onClose={() => setShowQuizModal(false)} />}
    </>
  )
}

export default PostSessionActions
