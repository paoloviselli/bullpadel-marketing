import { fal } from "@fal-ai/client";

export function configureFal() {
  fal.config({
    credentials: process.env.FAL_KEY,
  });
}

export interface FalGenerateParams {
  model: string;
  prompt: string;
  productImages?: string[]; // base64 data URIs (multi-angle)
  referenceImages?: string[]; // base64 data URIs for custom style
  width: number;
  height: number;
  aspectRatio: string; // e.g. "1:1", "9:16", "16:9"
}

export interface FalGenerateResult {
  imageUrl: string;
}

export async function generateImage(
  params: FalGenerateParams
): Promise<FalGenerateResult> {
  configureFal();

  const { model, prompt, productImages, referenceImages, width, height, aspectRatio } =
    params;

  // Build model-specific input
  const input = buildModelInput(model, {
    prompt,
    productImages,
    referenceImages,
    width,
    height,
    aspectRatio,
  });

  const result = await fal.subscribe(model, {
    input,
    logs: false,
  });

  // Extract image URL from model-specific response
  const imageUrl = extractImageUrl(result.data);
  if (!imageUrl) {
    throw new Error("No image returned from fal.ai");
  }

  return { imageUrl };
}

/**
 * Map our aspect ratio to GPT Image 1.5 size enum.
 * Only supports: "auto", "1024x1024", "1536x1024" (landscape), "1024x1536" (portrait)
 */
function gptImageSize(aspectRatio: string): string {
  if (aspectRatio === "16:9") return "1536x1024";
  if (aspectRatio === "9:16") return "1024x1536";
  return "1024x1024"; // 1:1 default
}

/**
 * Map our aspect ratio to Kontext aspect_ratio enum.
 * Supports: "21:9", "16:9", "4:3", "3:2", "1:1", "2:3", "3:4", "9:16", "9:21"
 */
function kontextAspectRatio(aspectRatio: string): string {
  const valid = ["21:9", "16:9", "4:3", "3:2", "1:1", "2:3", "3:4", "9:16", "9:21"];
  if (valid.includes(aspectRatio)) return aspectRatio;
  return "1:1";
}

function buildModelInput(
  model: string,
  params: {
    prompt: string;
    productImages?: string[];
    referenceImages?: string[];
    width: number;
    height: number;
    aspectRatio: string;
  }
): Record<string, unknown> {
  const { prompt, productImages, referenceImages, width, height, aspectRatio } = params;

  // GPT Image 1.5 edit endpoint
  if (model.includes("gpt-image")) {
    // image_urls is required for the /edit endpoint — supports multiple product images
    const imageUrls: string[] = [];
    if (productImages) imageUrls.push(...productImages);
    if (referenceImages) imageUrls.push(...referenceImages);

    // If no images provided, we can't use the /edit endpoint
    // But we still try — fal.ai may handle it or error clearly
    return {
      prompt,
      image_size: gptImageSize(aspectRatio),
      output_format: "png",
      ...(imageUrls.length > 0 ? { image_urls: imageUrls } : {}),
    };
  }

  // Flux Kontext (uses aspect_ratio, not image_size; image_url is required)
  if (model.includes("kontext")) {
    const input: Record<string, unknown> = {
      prompt,
      aspect_ratio: kontextAspectRatio(aspectRatio),
      output_format: "png",
      num_images: 1,
    };
    if (productImages?.length) {
      input.image_url = productImages[0];
    }
    return input;
  }

  // Recraft V3 — supports image_size as object {width, height}
  return {
    prompt,
    image_size: { width, height },
    style: "realistic_image",
  };
}

function extractImageUrl(data: Record<string, unknown>): string | null {
  // Most fal models return { images: [{ url: "..." }] }
  const images = data?.images as Array<{ url?: string }> | undefined;
  if (images?.[0]?.url) {
    return images[0].url;
  }

  // Some models return { image: { url: "..." } }
  const image = data?.image as { url?: string } | undefined;
  if (image?.url) {
    return image.url;
  }

  // Fallback: check for output.url
  const output = data?.output as { url?: string } | undefined;
  if (output?.url) {
    return output.url;
  }

  return null;
}
