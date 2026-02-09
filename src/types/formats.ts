import type { ImageConfig } from "./openrouter";

export interface OutputFormat {
  id: string;
  name: string;
  label: string;
  aspectRatio: string;
  width: number;
  height: number;
  description: string;
  apiAspectRatio: ImageConfig["aspect_ratio"];
}
