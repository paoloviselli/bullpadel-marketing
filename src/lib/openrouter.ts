import type {
  OpenRouterRequest,
  OpenRouterResponse,
  OpenRouterModelsResponse,
  OpenRouterContentPart,
  ImageConfig,
} from "@/types/openrouter";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

export class OpenRouterClient {
  constructor(private apiKey: string) {}

  async generateImage(params: {
    model: string;
    prompt: string;
    productImageBase64?: string;
    styleReferenceBase64?: string;
    imageConfig?: ImageConfig;
  }): Promise<OpenRouterResponse> {
    const content: OpenRouterContentPart[] = [];

    if (params.productImageBase64) {
      content.push({
        type: "image_url",
        image_url: { url: params.productImageBase64 },
      });
    }
    if (params.styleReferenceBase64) {
      content.push({
        type: "image_url",
        image_url: { url: params.styleReferenceBase64 },
      });
    }

    content.push({ type: "text", text: params.prompt });

    const body: OpenRouterRequest = {
      model: params.model,
      messages: [{ role: "user", content }],
      modalities: ["image", "text"],
      image_config: params.imageConfig,
    };

    const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://mrhsport.com",
        "X-Title": "MRH Sport AI",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`OpenRouter API error ${res.status}: ${errorText}`);
    }

    return res.json();
  }

  async listImageModels(): Promise<OpenRouterModelsResponse> {
    const res = await fetch(`${OPENROUTER_BASE_URL}/models`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch models: ${res.status}`);
    }

    const data: OpenRouterModelsResponse = await res.json();

    data.data = data.data.filter(
      (m) =>
        m.architecture?.output_modalities?.includes("image")
    );

    return data;
  }
}

export function formatPrice(pricePerToken: string): string {
  const price = parseFloat(pricePerToken);
  if (isNaN(price) || price === 0) return "Free";
  if (price < 0.001) return `$${(price * 1_000_000).toFixed(2)}/M`;
  return `$${price.toFixed(4)}`;
}

export function formatImagePrice(priceStr?: string): string {
  if (!priceStr) return "Pricing varies";
  const price = parseFloat(priceStr);
  if (isNaN(price) || price === 0) return "Free";
  return `~$${price.toFixed(3)}/image`;
}

export function estimateCost(model: {
  pricing: { prompt: string; completion: string; image?: string };
}): string {
  if (model.pricing.image) {
    return formatImagePrice(model.pricing.image);
  }
  const promptCost = parseFloat(model.pricing.prompt);
  const completionCost = parseFloat(model.pricing.completion);
  if (isNaN(promptCost) && isNaN(completionCost)) return "Pricing varies";
  const estimated = (promptCost * 1000 + completionCost * 1000);
  if (estimated === 0) return "Free";
  return `~$${estimated.toFixed(4)}/gen`;
}
