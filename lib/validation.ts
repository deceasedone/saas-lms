import { z } from "zod";
import { subjects, voices } from "@/constants";

const isSubject = (value: string) => subjects.includes(value);
const isVoice = (value: string) => Object.hasOwn(voices, value);
const isStyle = (value: string) => Object.hasOwn(voices.male, value);

/** Shared by the form and the server, so both apply the same rules. */
export const companionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Companion name is required." })
    .max(100, { message: "Keep the name under 100 characters." }),
  subject: z.string().refine(isSubject, { message: "Subject is required." }),
  topic: z
    .string()
    .trim()
    .min(1, { message: "Topic is required." })
    .max(1000, { message: "Keep the topic under 1,000 characters." }),
  voice: z.string().refine(isVoice, { message: "Voice is required." }),
  style: z.string().refine(isStyle, { message: "Style is required." }),
  duration: z.coerce
    .number<number>()
    .int({ message: "Use whole minutes." })
    .min(1, { message: "Sessions must be at least 1 minute." })
    .max(60, { message: "Sessions can be up to 60 minutes." }),
});

/** What the app sends to the AI to write notes or a quiz. */
export const studyRequestSchema = z.object({
  transcript: z
    .string()
    .trim()
    .min(1, { message: "There is no conversation to work from yet." })
    .max(100_000, { message: "This conversation is too long to summarise." }),
  subject: z.string().refine(isSubject, { message: "This subject isn't supported." }),
  topic: z.string().trim().min(1).max(5000),
});
