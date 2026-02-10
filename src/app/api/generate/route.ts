import { NextResponse } from "next/server";
import { generateImage } from "@/lib/fal";

export async function POST(request: Request) {
  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    return NextResponse.json(
      { error: "FAL_KEY not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const {
      model,
      prompt,
      productImages,
      referenceImages,
      width,
      height,
      aspectRatio,
    }: {
      model: string;
      prompt: string;
      productImages?: string[];
      referenceImages?: string[];
      width: number;
      height: number;
      aspectRatio: string;
    } = body;

    if (!model || !prompt) {
      return NextResponse.json(
        { error: "model and prompt are required" },
        { status: 400 }
      );
    }

    const result = await generateImage({
      model,
      prompt,
      productImages,
      referenceImages,
      width: width || 1080,
      height: height || 1080,
      aspectRatio: aspectRatio || "1:1",
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[generate] fal.ai error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
