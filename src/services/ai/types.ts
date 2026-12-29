import type { PlatformId, ToneId } from "@/types/content";

export type AIErrorCode =
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "RATE_LIMITED"
  | "MODEL_ERROR"
  | "INVALID_OUTPUT"
  | "EMPTY_OUTPUT"
  | "NETWORK_ERROR";

export class AIProviderError extends Error {
  readonly code: AIErrorCode;
  readonly status: number;

  constructor(code: AIErrorCode, message: string, status = 500) {
    super(message);
    this.name = "AIProviderError";
    this.code = code;
    this.status = status;
  }
}

export interface AIRepurposeInput {
  sourceText: string;
  platforms: PlatformId[];
  tone: ToneId;
  instructions: string;
}

export interface AIRepurposeResult {
  results: Array<{
    platform: PlatformId;
    content: string;
  }>;
  provider: string;
  model: string;
}

export interface AIProviderStatus {
  configured: boolean;
  provider: string;
  model: string;
  message: string;
}

export interface AIProvider {
  readonly name: string;
  getStatus(): AIProviderStatus;
  repurpose(input: AIRepurposeInput): Promise<AIRepurposeResult>;
}
