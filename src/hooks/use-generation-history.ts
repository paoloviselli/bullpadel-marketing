"use client";

import { useState, useEffect, useCallback } from "react";
import type { HistoryEntry } from "@/types/history";
import {
  getHistory,
  addToHistory,
  removeFromHistory,
  toggleFavorite as toggleFav,
  clearHistory,
} from "@/lib/storage";

export function useGenerationHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const addEntry = useCallback((entry: HistoryEntry) => {
    addToHistory(entry);
    setHistory(getHistory());
  }, []);

  const removeEntry = useCallback((id: string) => {
    removeFromHistory(id);
    setHistory(getHistory());
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    toggleFav(id);
    setHistory(getHistory());
  }, []);

  const clearAll = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  const favorites = history.filter((e) => e.favorite);

  return { history, addEntry, removeEntry, toggleFavorite, clearAll, favorites };
}
