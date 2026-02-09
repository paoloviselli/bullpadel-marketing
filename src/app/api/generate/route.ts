import { NextResponse } from "next/server";
import { OpenRouterClient } from "@/lib/openrouter";
import type { ImageConfig } from "@/types/openrouter";

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const {
      model,
      prompt,
      productImage,
      styleReference,
      imageConfig,
    }: {
      model: string;
      prompt: string;
      productImage?: string;
      styleReference?: string;
      imageConfig?: ImageConfig;
    } = body;

    if (!model || !prompt) {
      return NextResponse.json(
        { error: "model and prompt are required" },
        { status: 400 }
      );
    }

    const client = new OpenRouterClient(apiKey);
    const response = await client.generateImage({
      model,
      prompt,
      productImageBase64: productImage,
      styleReferenceBase64: styleReference,
      imageConfig,
    });

    return NextResponse.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
