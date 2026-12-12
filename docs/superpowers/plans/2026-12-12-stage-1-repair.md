# Stage 1 Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the app work again, close the known security holes and fix the confirmed bugs.

**Architecture:** Move logic that is wrong today out of components into small pure modules under `lib/`, tested with Vitest. Server actions check sign-in and input themselves. Each package upgrade is its own commit.

**Tech Stack:** Next.js, React 19, Clerk 6, Supabase, Vapi, AI SDK, Zod, Vitest

**Spec:** `docs/superpowers/specs/2026-12-12-stage-1-repair-design.md`

## Global Constraints
- Node >= 22 (AI SDK 7 and Vitest 5 need it).
- Models: `gemini-3.5-flash-lite` (backup `gemini-3.8-flash`), `gpt-5.6-luna`. Named only in `constants/ai-models.ts`.
- Vapi session limit: 10 to 43200 seconds. Form range: 1 to 60 minutes.
- Never read, print or commit `.env*` files.

## Review Focus
- A quiz question left unanswered (-1) counts as wrong, not as an error. (Task 2)
- An empty transcript is refused before any AI call. (Task 3)
- A very long transcript is refused (limit 100,000 characters). (Task 3)
- A session length that is missing or out of range still gives a valid limit. (Task 2)
- An unknown voice or style falls back to a working voice. (Task 2)

### Task 1: Patch Next.js
**Files:** `package.json`, `package-lock.json`
- [x] Install `next@15.5.29` and `eslint-config-next@15.5.29`
- [x] `npm run build` succeeds
- [x] Commit

### Task 2: Session, quiz and notes logic
**Files:** Create `lib/session.ts`, `lib/quiz.ts`, `lib/escape-html.ts`, `vitest.config.ts`, `tests/*.test.ts`. Modify `lib/utils.ts`, `CompanionComponent.tsx`, `PostSessionActions.tsx`, `QuizModal.tsx`, `NotesModal.tsx`.

**Produces:**
- `formatTranscript(newestFirst: {role: string; content: string}[]): string`
- `sessionLimitSeconds(minutes: unknown): number` (default 15 minutes, clamped to 1 to 60)
- `shuffleQuiz(quiz: QuizQuestion[]): QuizQuestion[]`, `scoreQuiz(quiz: QuizQuestion[], answers: number[]): number`
- `escapeHtml(text: string): string`
- `configureAssistant(voice: string, style: string, minutes: unknown)`

- [x] Tests fail, implement, tests pass, commit

### Task 3: Server-side checks
**Files:** Create `lib/validation.ts`, `tests/companion.actions.test.ts`, `tests/ai.actions.test.ts`. Modify both action files, `CompanionForm.tsx`, `PostSessionActions.tsx`, `app/my-journey/page.tsx`.

**Produces:**
- `companionSchema` (form and server share it), `transcriptSchema`
- `createCompanion(input): Promise<{ok: true; id: string} | {ok: false; error: string}>`
- `generateNotesFromTranscript(...)`: `{ok: true; notes: string} | {ok: false; error: string}`
- `generateQuizFromTranscript(...)`: `{ok: true; quiz: QuizQuestion[]} | {ok: false; error: string}`
- `getUserSessions()`, `getUserCompanions()`, `getBookmarkedCompanions()` take the user from the session, not from an argument

- [x] Tests: signed out is refused and nothing is written or generated; over the limit is refused; extra fields are dropped; valid input succeeds
- [x] Form uses `router.push` after success and shows the error otherwise
- [x] Commit

### Task 4: AI models and SDKs
**Files:** Create `constants/ai-models.ts`. Modify `lib/actions/ai.actions.ts`, `lib/utils.ts`, `package.json`.
- [x] `ai@7`, `@ai-sdk/google@4`, `zod@4`, `@vapi-ai/web@2.7.1`, `@hookform/resolvers@5.9.2`
- [x] Tests assert the model names used; types and build pass; commit

### Task 5: Remaining vulnerable packages
- [x] `@clerk/nextjs@6.39.12`, `jspdf@4.2.1`, then `npm audit fix` without `--force`
- [x] Re-run `npm audit`; list what remains and why; commit

### Task 6: Next.js 16
- [x] `next@16`, `eslint-config-next@16`, `middleware.ts` becomes `proxy.ts`, lint script becomes `eslint .`
- [x] Build passes; commit

### Task 7: Build checks and final verification
- [x] Remove `ignoreBuildErrors` and the lint bypass; fix the 2 type errors and the lint errors
- [x] Tests, types, lint, build and audit all run; signed-out pages load in a browser; commit
