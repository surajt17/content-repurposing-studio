import { z } from "zod";
import {
  MAX_INSTRUCTIONS_CHARS,
  MAX_SOURCE_CHARS,
  MIN_SOURCE_CHARS,
} from "@/utils/constants";

export const platformIdSchema = z.enum([
  "linkedin",
  "twitter",
  "instagram",
  "facebook",
  "newsletter",
]);

export const toneIdSchema = z.enum([
  "professional",
  "conversational",
  "witty",
  "educational",
  "persuasive",
  "storytelling",
  "friendly",
  "thought-provoking",
]);

export const generateRequestSchema = z.object({
  sourceText: z
    .string()
    .trim()
    .min(
      MIN_SOURCE_CHARS,
      `Please paste at least ${MIN_SOURCE_CHARS} characters of source content.`
    )
    .max(
      MAX_SOURCE_CHARS,
      `Source content is too long. Please keep it under ${MAX_SOURCE_CHARS.toLocaleString("en-US")} characters.`
    ),
  platforms: z
    .array(platformIdSchema)
    .min(1, "Please select at least one platform.")
    .max(5, "Too many platforms selected."),
  tone: toneIdSchema,
  instructions: z
    .string()
    .trim()
    .max(
      MAX_INSTRUCTIONS_CHARS,
      `Additional instructions must be ${MAX_INSTRUCTIONS_CHARS} characters or fewer.`
    )
    .optional()
    .default(""),
});

export const aiStructuredOutputSchema = z.object({
  results: z
    .array(
      z.object({
        platform: platformIdSchema,
        content: z.string().trim().min(10, "Generated content was unexpectedly empty."),
      })
    )
    .min(1, "The AI returned no generated items."),
});

export function dedupePlatforms<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}
