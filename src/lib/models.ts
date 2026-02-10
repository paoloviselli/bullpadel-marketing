export interface FalModel {
  id: string;
  name: string;
  description: string;
  supportsImageInput: boolean;
}

export const FAL_MODELS: FalModel[] = [
  {
    id: "fal-ai/gpt-image-1.5/edit",
    name: "GPT Image 1.5",
    description: "Best for product photography — preserves product details",
    supportsImageInput: true,
  },
  {
    id: "fal-ai/flux-pro/kontext",
    name: "FLUX Kontext Pro",
    description: "Precise image editing with character consistency",
    supportsImageInput: true,
  },
  {
    id: "fal-ai/recraft-v3",
    name: "Recraft V3",
    description: "High-quality creative generation and style control",
    supportsImageInput: false,
  },
];
