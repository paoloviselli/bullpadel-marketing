import type { OutputFormat } from "./formats";

export interface HistoryEntry {
  id: string;
  imageUrl: string;
  prompt: string;
  model: string;
  modelName: string;
  format: OutputFormat;
  styleReferenceId: string | null;
  productImagePreview: string | null;
  timestamp: number;
  favorite: boolean;
}
