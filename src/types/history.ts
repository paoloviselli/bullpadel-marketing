import type { OutputFormat } from "./formats";

export interface HistoryEntry {
  id: string;
  imageUrl: string;
  prompt: string;
  model: string;
  modelName: string;
  format: OutputFormat;
  styleReferenceId: string | null;
  productImagePreviews: string[];
  timestamp: number;
  favorite: boolean;
}
