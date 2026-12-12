// Every AI model the app uses. Providers retire models regularly, so check here
// first if notes, quizzes or voice sessions stop working:
//   https://ai.google.dev/gemini-api/docs/deprecations
//   https://developers.openai.com/api/docs/deprecations

/** Writes study notes and quizzes. Chosen for speed: 3.8 Flash often stalls. */
export const STUDY_MODEL = "gemini-3.5-flash-lite";

/** Takes over when STUDY_MODEL is overloaded, stuck, over quota or retired. */
export const BACKUP_STUDY_MODEL = "gemini-3.8-flash";

/** How long to wait for each of the two study models. */
export const STUDY_TIMEOUT_MS = 25_000;

/** Runs the voice tutor. Must be an OpenAI model that Vapi supports. */
export const VOICE_MODEL = "gpt-5.6-luna";
