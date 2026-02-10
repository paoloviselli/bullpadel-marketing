"use client";

import { useState, useCallback } from "react";
import type { HistoryEntry } from "@/types/history";

export function useGenerationHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const addEntry = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 50));
  }, []);

  const removeEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setHistory((prev) =>
      prev.map((e) => (e.id === id ? { ...e, favorite: !e.favorite } : e))
    );
  }, []);

  const clearAll = useCallback(() => setHistory([]), []);

  const favorites = history.filter((e) => e.favorite);

  return { history, addEntry, removeEntry, toggleFavorite, clearAll, favorites };
}
