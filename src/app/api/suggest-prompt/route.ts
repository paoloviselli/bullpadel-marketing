import { NextResponse } from "next/server";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const PROMPT_MODEL = "google/gemini-2.5-flash";

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY not configured" },
      { status: 500 }
    );
  }

  try {
    const { productDescription, styleName, formatName } = await request.json();

    const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://mrhsport.com",
        "X-Title": "MRH Sport AI",
      },
      body: JSON.stringify({
        model: PROMPT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a marketing prompt engineer for a premium sports brand. Generate concise, vivid image generation prompts for creating professional marketing assets. The prompt should describe the desired output image in detail. Output ONLY the prompt text, no explanations or quotation marks.",
          },
          {
            role: "user",
            content: `Generate a marketing image prompt for a sports product.
Product: ${productDescription || "padel racket"}
Style: ${styleName || "professional product photography"}
Format: ${formatName || "social media post"}
Brand voice: Premium, athletic, innovative.
The image should feature the product prominently with compelling visual treatment.`,
          },
        ],
        max_tokens: 250,
      }),
    });

    if (!res.ok) {
      throw new Error(`Prompt suggestion failed: ${res.status}`);
    }

    const data = await res.json();
    const prompt = data.choices?.[0]?.message?.content?.trim() || "";

    return NextResponse.json({ prompt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
