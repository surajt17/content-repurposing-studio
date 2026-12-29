import { GeminiProvider } from "@/services/ai/geminiProvider";
import type { AIProvider } from "@/services/ai/types";

/**
 * Returns the active AI provider.
 * Additional providers (e.g. OpenAI, Anthropic) can be plugged in here later
 * without changing any frontend components or API route logic.
 */
export function getAIProvider(): AIProvider {
  return new GeminiProvider();
}
