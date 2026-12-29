import { GoogleGenAI, Type } from "@google/genai";
import { buildRepurposePrompt, SYSTEM_INSTRUCTION } from "@/services/ai/prompts";
import {
  AIProviderError,
  type AIProvider,
  type AIProviderStatus,
  type AIRepurposeInput,
  type AIRepurposeResult,
} from "@/services/ai/types";
import { aiStructuredOutputSchema } from "@/utils/validation";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

function getApiKey(): string {
  return (process.env.GEMINI_API_KEY ?? "").trim();
}

function getModelName(): string {
  const configured = (process.env.GEMINI_MODEL ?? "").trim();
  return configured || DEFAULT_GEMINI_MODEL;
}

function isPlaceholderKey(apiKey: string): boolean {
  return !apiKey || apiKey === "your_gemini_api_key_here";
}

function mapGeminiError(error: unknown): AIProviderError {
  if (error instanceof AIProviderError) {
    return error;
  }

  const rawMessage = error instanceof Error ? error.message : String(error ?? "");
  const normalized = rawMessage.toLowerCase();

  if (
    normalized.includes("api key not valid") ||
    normalized.includes("api_key_invalid") ||
    normalized.includes("unauthenticated") ||
    normalized.includes("permission denied") ||
    normalized.includes("401") ||
    normalized.includes("403")
  ) {
    return new AIProviderError(
      "INVALID_API_KEY",
      "Your Gemini API key was rejected. Double-check GEMINI_API_KEY in your .env.local file (or Vercel environment variables) and make sure the key is active.",
      401
    );
  }

  if (
    normalized.includes("429") ||
    normalized.includes("quota") ||
    normalized.includes("rate limit") ||
    normalized.includes("resource_exhausted")
  ) {
    return new AIProviderError(
      "RATE_LIMITED",
      "Gemini rate limit or quota reached. Please wait a moment and try again, or check your usage limits in Google AI Studio.",
      429
    );
  }

  if (
    normalized.includes("not found") &&
    normalized.includes("model")
  ) {
    return new AIProviderError(
      "MODEL_ERROR",
      `The configured Gemini model ("${getModelName()}") could not be found. Check GEMINI_MODEL in your .env.local file or leave it blank to use the default.`,
      400
    );
  }

  if (
    normalized.includes("fetch failed") ||
    normalized.includes("network") ||
    normalized.includes("enotfound") ||
    normalized.includes("etimedout") ||
    normalized.includes("timeout")
  ) {
    return new AIProviderError(
      "NETWORK_ERROR",
      "Could not reach Google Gemini right now. Please check your internet connection and try again.",
      502
    );
  }

  return new AIProviderError(
    "MODEL_ERROR",
    "Gemini could not finish generating content right now. Please try again in a moment.",
    502
  );
}

export class GeminiProvider implements AIProvider {
  readonly name = "Google Gemini";

  getStatus(): AIProviderStatus {
    const apiKey = getApiKey();
    const model = getModelName();

    if (isPlaceholderKey(apiKey)) {
      return {
        configured: false,
        provider: this.name,
        model,
        message:
          "Gemini API key is not configured yet. Add GEMINI_API_KEY to a .env.local file (see .env.example) and restart the app.",
      };
    }

    return {
      configured: true,
      provider: this.name,
      model,
      message: `Connected to ${this.name} (${model}).`,
    };
  }

  async repurpose(input: AIRepurposeInput): Promise<AIRepurposeResult> {
    const apiKey = getApiKey();
    const model = getModelName();

    if (isPlaceholderKey(apiKey)) {
      throw new AIProviderError(
        "MISSING_API_KEY",
        "AI generation isn't set up yet. Add your Gemini API key to .env.local as GEMINI_API_KEY (see .env.example), then restart the app.",
        503
      );
    }

    try {
      const client = new GoogleGenAI({ apiKey });
      const prompt = buildRepurposePrompt(input);

      const response = await client.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.65,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              results: {
                type: Type.ARRAY,
                description: "One adapted draft per requested platform.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: {
                      type: Type.STRING,
                      enum: input.platforms,
                      description: "The exact platform ID requested.",
                    },
                    content: {
                      type: Type.STRING,
                      description:
                        "The finished, ready-to-edit content adapted specifically for that platform.",
                    },
                  },
                  required: ["platform", "content"],
                },
              },
            },
            required: ["results"],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new AIProviderError(
          "EMPTY_OUTPUT",
          "Gemini returned an empty response. Please try generating again.",
          502
        );
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        throw new AIProviderError(
          "INVALID_OUTPUT",
          "Gemini returned a response that could not be formatted properly. Please try generating again.",
          502
        );
      }

      const validated = aiStructuredOutputSchema.safeParse(parsedJson);
      if (!validated.success) {
        throw new AIProviderError(
          "INVALID_OUTPUT",
          "Gemini returned an unexpected format. Please try generating again.",
          502
        );
      }

      const resultMap = new Map(
        validated.data.results.map((item) => [item.platform, item.content.trim()])
      );

      const orderedResults = input.platforms
        .filter((platform) => {
          const text = resultMap.get(platform);
          return Boolean(text && text.length > 0);
        })
        .map((platform) => ({
          platform,
          content: resultMap.get(platform) as string,
        }));

      if (orderedResults.length !== input.platforms.length) {
        throw new AIProviderError(
          "INVALID_OUTPUT",
          "Gemini missed one or more selected platforms in its response. Please try again.",
          502
        );
      }

      return {
        results: orderedResults,
        provider: this.name,
        model,
      };
    } catch (error) {
      throw mapGeminiError(error);
    }
  }
}
