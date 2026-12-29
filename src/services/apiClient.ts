import type {
  GenerateRequestPayload,
  GenerateResponsePayload,
  StatusResponsePayload,
} from "@/types/content";

export class ApiClientError extends Error {
  readonly code?: string;
  readonly status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

export async function generateContent(
  payload: GenerateRequestPayload,
  signal?: AbortSignal
): Promise<GenerateResponsePayload> {
  let response: Response;

  try {
    response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiClientError(
      "Could not reach the server. Make sure the app is running and check your internet connection.",
      0,
      "NETWORK_ERROR"
    );
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : "Something went wrong while generating content. Please try again.";
    const code = typeof data?.code === "string" ? data.code : undefined;
    throw new ApiClientError(message, response.status, code);
  }

  if (!data || !Array.isArray(data.results)) {
    throw new ApiClientError(
      "Received an unexpected response from the server. Please try again.",
      502,
      "INVALID_OUTPUT"
    );
  }

  return data as unknown as GenerateResponsePayload;
}

export async function fetchServiceStatus(): Promise<StatusResponsePayload> {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Status request failed");
    }
    return (await response.json()) as StatusResponsePayload;
  } catch {
    return {
      configured: false,
      provider: "Google Gemini",
      model: "gemini-3.5-flash-lite",
      message: "Unable to check AI service status right now.",
    };
  }
}
