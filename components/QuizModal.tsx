"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { HelpCircle, CheckCircle, XCircle, RefreshCw, ArrowRight, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { scoreQuiz, shuffleQuiz, type QuizQuestion } from "@/lib/quiz"

interface QuizModalProps {
  quiz: QuizQuestion[]
  topic: string
  onClose: () => void
}

const QuizModal = ({ quiz, topic, onClose }: QuizModalProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(Array(quiz.length).fill(-1))
  const [showResults, setShowResults] = useState(false)
  const [shuffledQuiz, setShuffledQuiz] = useState<QuizQuestion[]>(quiz)

  const handleSelectAnswer = (optionIndex: number) => {
    if (showResults) return

    const newSelectedAnswers = [...selectedAnswers]
    newSelectedAnswers[currentQuestion] = optionIndex
    setSelectedAnswers(newSelectedAnswers)
  }

  const handleNextQuestion = () => {
    if (currentQuestion < quiz.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setShowResults(true)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleRestartQuiz = () => {
    setShuffledQuiz(shuffleQuiz(quiz))
    setCurrentQuestion(0)
    setSelectedAnswers(Array(quiz.length).fill(-1))
    setShowResults(false)
  }

  const score = scoreQuiz(shuffledQuiz, selectedAnswers)
  const scorePercentage = Math.round((score / quiz.length) * 100)

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col bg-white p-0 border-0 shadow-2xl">
        <DialogHeader className="p-6 border-b border-blush/30 sticky top-0 bg-white z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 bg-coral rounded-lg flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-white" />
              </div>
              <DialogTitle className="text-2xl font-bold text-ink">Practice Quiz</DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-coral text-white border-0">{quiz.length} Questions</Badge>
              {showResults && (
                <Badge
                  className={cn(
                    "border-0",
                    scorePercentage >= 70
                      ? "bg-green-500 text-white"
                      : scorePercentage >= 40
                        ? "bg-yellow-500 text-white"
                        : "bg-red-500 text-white",
                  )}
                >
                  Score: {score}/{quiz.length}
                </Badge>
              )}
            </div>
          </div>
          <div className="text-ink/75 mt-1">{topic}</div>

          {/* Progress Bar */}
          {!showResults && (
            <div className="mt-4 w-full bg-blush/20 rounded-full h-2.5">
              <div
                className="bg-coral h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quiz.length) * 100}%` }}
              ></div>
            </div>
          )}
        </DialogHeader>

        {/* Quiz Content */}
        <div className="overflow-y-auto p-6 flex-grow">
          {showResults ? (
            <div className="space-y-6">
              <div className="text-center py-6">
                <div
                  className={cn(
                    "w-24 h-24 rounded-full mx-auto flex items-center justify-center",
                    scorePercentage >= 70 ? "bg-green-100" : scorePercentage >= 40 ? "bg-yellow-100" : "bg-red-100",
                  )}
                >
                  <span
                    className={cn(
                      "text-4xl font-bold",
                      scorePercentage >= 70
                        ? "text-green-600"
                        : scorePercentage >= 40
                          ? "text-yellow-600"
                          : "text-red-600",
                    )}
                  >
                    {scorePercentage}%
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-ink mt-4">
                  {scorePercentage >= 70
                    ? "Great job! 🎉"
                    : scorePercentage >= 40
                      ? "Good effort! 👍"
                      : "Keep practicing! 💪"}
                </h3>
                <p className="text-ink/75 mt-2">
                  You answered {score} out of {quiz.length} questions correctly.
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-xl font-semibold text-ink">Review Your Answers</h4>
                {shuffledQuiz.map((question, index) => (
                  <Card
                    key={index}
                    className={cn(
                      "border",
                      selectedAnswers[index] === question.correctAnswer
                        ? "border-green-300 bg-green-50"
                        : "border-red-300 bg-red-50",
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {selectedAnswers[index] === question.correctAnswer ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <div className="space-y-2">
                          <p className="font-medium text-ink">
                            {index + 1}. {question.question}
                          </p>
                          <div className="space-y-1">
                            {question.options.map((option, optionIndex) => (
                              <div
                                key={optionIndex}
                                className={cn(
                                  "p-2 rounded-md text-sm",
                                  optionIndex === question.correctAnswer
                                    ? "bg-green-200 text-green-800"
                                    : optionIndex === selectedAnswers[index]
                                      ? "bg-red-200 text-red-800"
                                      : "bg-gray-100 text-ink/75",
                                )}
                              >
                                {option}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge className="bg-sun text-ink border-0">
                  Question {currentQuestion + 1} of {quiz.length}
                </Badge>
              </div>

              <h3 className="text-xl font-semibold text-ink">{shuffledQuiz[currentQuestion].question}</h3>

              <div className="space-y-3">
                {shuffledQuiz[currentQuestion].options.map((option, optionIndex) => (
                  <button
                    type="button"
                    key={optionIndex}
                    aria-pressed={selectedAnswers[currentQuestion] === optionIndex}
                    className={cn(
                      "w-full p-4 rounded-lg border cursor-pointer text-left transition-all duration-200",
                      selectedAnswers[currentQuestion] === optionIndex
                        ? "border-ocean bg-ocean/10"
                        : "border-blush/50 hover:border-ocean/50 hover:bg-blush/5",
                    )}
                    onClick={() => handleSelectAnswer(optionIndex)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium",
                          selectedAnswers[currentQuestion] === optionIndex
                            ? "bg-ocean text-white"
                            : "bg-blush/30 text-ink",
                        )}
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </div>
                      <span className="text-ink">{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="p-4 sm:p-6 border-t border-blush/30 sticky bottom-0 bg-white z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {showResults ? (
              <>
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button
                  onClick={handleRestartQuiz}
                  className="bg-coral hover:bg-coral-dark text-white font-semibold"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handlePreviousQuestion}
                  disabled={currentQuestion === 0}
                  className="border-blush/50 text-ink"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                <Button
                  onClick={handleNextQuestion}
                  disabled={selectedAnswers[currentQuestion] === -1}
                  className="bg-coral hover:bg-coral-dark text-white font-semibold"
                >
                  {currentQuestion === quiz.length - 1 ? "Finish Quiz" : "Next Question"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default QuizModal
