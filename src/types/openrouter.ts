export interface OpenRouterRequest {
  model: string;
  messages: OpenRouterMessage[];
  modalities?: ("text" | "image")[];
  image_config?: ImageConfig;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string | OpenRouterContentPart[];
}

export type OpenRouterContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface ImageConfig {
  aspect_ratio?:
    | "1:1"
    | "2:3"
    | "3:2"
    | "3:4"
    | "4:3"
    | "4:5"
    | "5:4"
    | "9:16"
    | "16:9"
    | "21:9";
  image_size?: "1K" | "2K" | "4K";
}

export interface OpenRouterResponse {
  id: string;
  model: string;
  choices: OpenRouterChoice[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface OpenRouterChoice {
  index: number;
  message: {
    role: "assistant";
    content: string | null;
    images?: OpenRouterImage[];
  };
  finish_reason: string;
}

export interface OpenRouterImage {
  type?: "image_url";
  image_url: {
    url: string;
  };
}

export interface OpenRouterModel {
  id: string;
  name: string;
  description?: string;
  pricing: {
    prompt: string;
    completion: string;
    image?: string;
  };
  context_length: number;
  architecture: {
    input_modalities: string[];
    output_modalities: string[];
  };
  top_provider?: {
    max_completion_tokens?: number;
  };
}

export interface OpenRouterModelsResponse {
  data: OpenRouterModel[];
}
