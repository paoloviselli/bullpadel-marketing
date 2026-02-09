import { NextResponse } from "next/server";
import { OpenRouterClient } from "@/lib/openrouter";

let cachedModels: { data: unknown; timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function GET() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY not configured" },
      { status: 500 }
    );
  }

  if (cachedModels && Date.now() - cachedModels.timestamp < CACHE_DURATION) {
    return NextResponse.json(cachedModels.data);
  }

  try {
    const client = new OpenRouterClient(apiKey);
    const models = await client.listImageModels();

    cachedModels = { data: models, timestamp: Date.now() };

    return NextResponse.json(models);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
