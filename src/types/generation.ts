import type { OutputFormat } from "./formats";
import type { StyleReference } from "./styles";

export type GenerationStatus =
  | "idle"
  | "uploading"
  | "configuring"
  | "generating"
  | "completed"
  | "error";

export interface GenerationState {
  status: GenerationStatus;
  productImage: UploadedImage | null;
  styleReference: StyleReference | null;
  format: OutputFormat | null;
  model: string | null;
  prompt: string;
  result: GenerationResult | null;
  error: string | null;
}

export interface UploadedImage {
  base64: string;
  preview: string;
  name: string;
  size: number;
}

export interface GenerationResult {
  id: string;
  imageUrl: string;
  prompt: string;
  model: string;
  format: OutputFormat;
  timestamp: number;
  productImagePreview?: string;
  styleReferenceId?: string;
}
