"use client";

import { FAL_MODELS, type FalModel } from "@/lib/models";

export function useModels() {
  return {
    models: FAL_MODELS,
    isLoading: false,
    error: null as string | null,
  };
}

export type { FalModel };
