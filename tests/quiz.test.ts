import { describe, expect, it } from "vitest";
import { scoreQuiz, shuffleQuiz, type QuizQuestion } from "@/lib/quiz";

const quiz: QuizQuestion[] = [0, 1, 2, 3, 0, 1].map((correctAnswer, i) => ({
  question: `Q${i}`,
  options: ["a", "b", "c", "d"],
  correctAnswer,
}));

describe("scoreQuiz", () => {
  it("counts answers against the order the questions were shown in", () => {
    const shown = [...quiz].reverse();
    const allCorrect = shown.map((q) => q.correctAnswer);

    expect(scoreQuiz(shown, allCorrect)).toBe(quiz.length);
  });

  it("counts unanswered questions as wrong", () => {
    expect(scoreQuiz(quiz, quiz.map(() => -1))).toBe(0);
    expect(scoreQuiz(quiz, [])).toBe(0);
  });
});

describe("shuffleQuiz", () => {
  it("keeps every question and leaves the original alone", () => {
    const before = quiz.map((q) => q.question);
    const shuffled = shuffleQuiz(quiz);

    expect(shuffled.map((q) => q.question).sort()).toEqual([...before].sort());
    expect(quiz.map((q) => q.question)).toEqual(before);
  });
});
