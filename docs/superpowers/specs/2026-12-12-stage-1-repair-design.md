# Stage 1: Repair

**Why:** The app's AI features depend on models that have been shut down, several
dependencies have critical vulnerabilities, and a few bugs give learners wrong
results. The goal is a demo that works and is safe to put online.

## Goals
- Run on supported AI models, with every model name in one file.
- No known critical or high vulnerabilities in packages the running app uses.
- Fix: reversed transcripts, wrong scores after "Try Again", lost redirect after
  creating a companion, chosen session length ignored.
- Only signed-in users can spend AI quota. The companion limit is enforced when a
  companion is created, not only on the page.
- Type errors fail the build again.

## Non-goals
Saving transcripts, notes or scores (stage 2). Database setup, demo copy, dark
mode and mobile (stage 3). No visual redesign.

## Approaches
1. **Patch Next.js 15 first, fix bugs, then move to 16 (chosen).** Closes the
   security holes immediately and shows which upgrade caused any breakage.
2. Jump straight to Next.js 16. Fewer steps, but failures are harder to trace.
3. Stay on Next.js 15. Least work, but that line is at the end of its support.

## Decisions
- Notes and quiz: `gemini-3.5-flash-lite`, with `gemini-3.8-flash` as backup. 3.8 Flash was
  first choice, but every live request to it hung. Each model gets 25 seconds.
- Voice: `gpt-5.6-luna` through Vapi. GPT-4.1 was rejected: it shuts down 2027-01-14.
- Clerk stays on 6.x (6.39.12 has the fixes). Version 7 is not needed for this stage.
- Server actions return `{ ok, ... }` results, because Next.js hides thrown error
  messages in production.
- Companion text is escaped before it goes into the PDF page. Other users write it,
  so unescaped text could run code in the learner's browser.
