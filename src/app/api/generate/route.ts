import { NextResponse } from "next/server";
import { getAIProvider } from "@/services/ai";
import { AIProviderError } from "@/services/ai/types";
import { dedupePlatforms, generateRequestSchema } from "@/utils/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request format. Please try again." },
      { status: 400 }
    );
  }

  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Please check your inputs and try again.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const platforms = dedupePlatforms(parsed.data.platforms);
  const provider = getAIProvider();

  try {
    const output = await provider.repurpose({
      sourceText: parsed.data.sourceText,
      platforms,
      tone: parsed.data.tone,
      instructions: parsed.data.instructions ?? "",
    });

    return NextResponse.json(output, { status: 200 });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong while generating content. Please try again." },
      { status: 500 }
    );
  }
}
