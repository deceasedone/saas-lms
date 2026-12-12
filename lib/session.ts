const DEFAULT_MINUTES = 15;
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;

/** The live view keeps messages newest first. The AI needs them in spoken order. */
export const formatTranscript = (
  newestFirst: { role: string; content: string }[],
): string =>
  [...newestFirst]
    .reverse()
    .map(({ role, content }) => `${role}: ${content}`)
    .join("\n");

/** Call limit for Vapi, which otherwise ends every call after 10 minutes. */
export const sessionLimitSeconds = (minutes: unknown): number => {
  const chosen =
    typeof minutes === "number" && Number.isFinite(minutes)
      ? minutes
      : DEFAULT_MINUTES;
  const clamped = Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, chosen));
  return Math.round(clamped * 60);
};

/** Whether the call began. Vapi returns nothing, or throws, when it can't start one. */
export const startCall = async (start: () => Promise<unknown>): Promise<boolean> => {
  try {
    return Boolean(await start());
  } catch (error) {
    console.error("Could not start the call:", error);
    return false;
  }
};
