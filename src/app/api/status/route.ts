import { NextResponse } from "next/server";
import { getAIProvider } from "@/services/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const provider = getAIProvider();
  return NextResponse.json(provider.getStatus(), { status: 200 });
}
