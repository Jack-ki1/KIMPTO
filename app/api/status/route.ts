import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      serverKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
      defaultModel: process.env.GEMINI_MODEL || "gemini-4-hydrogen",
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
