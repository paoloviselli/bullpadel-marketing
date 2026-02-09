"use client";

import { useState, useEffect, useCallback } from "react";
import type { OpenRouterModel } from "@/types/openrouter";

export function useModels() {
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/models");
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch models");
      }

      const data = await res.json();
      setModels(data.data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch models";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  return { models, isLoading, error, refresh: fetchModels };
}
