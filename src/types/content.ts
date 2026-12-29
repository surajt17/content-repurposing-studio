export type PlatformId =
  | "linkedin"
  | "twitter"
  | "instagram"
  | "facebook"
  | "newsletter";

export type ToneId =
  | "professional"
  | "conversational"
  | "witty"
  | "educational"
  | "persuasive"
  | "storytelling"
  | "friendly"
  | "thought-provoking";

export interface PlatformConfig {
  id: PlatformId;
  label: string;
  shortLabel: string;
  description: string;
  recommendedCharLimit?: number;
  limitNote?: string;
}

export interface ToneConfig {
  id: ToneId;
  label: string;
  description: string;
}

export interface GeneratedItem {
  platform: PlatformId;
  content: string;
  generatedAt: string;
  isSample?: boolean;
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  sourceText: string;
  platforms: PlatformId[];
  tone: ToneId;
  instructions: string;
  results: GeneratedItem[];
  provider?: string;
  model?: string;
}

export interface GenerateRequestPayload {
  sourceText: string;
  platforms: PlatformId[];
  tone: ToneId;
  instructions?: string;
}

export interface GenerateResponsePayload {
  results: Array<{
    platform: PlatformId;
    content: string;
  }>;
  provider: string;
  model: string;
}

export interface StatusResponsePayload {
  configured: boolean;
  provider: string;
  model: string;
  message: string;
}
