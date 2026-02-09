"use client";

import { cn } from "@/lib/utils";
import { Trash2, Star, Clock } from "lucide-react";
import type { HistoryEntry } from "@/types/history";

interface GenerationHistoryProps {
  history: HistoryEntry[];
  onSelect?: (entry: HistoryEntry) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  className?: string;
  itemClassName?: string;
  layout?: "grid" | "list" | "horizontal";
  columns?: 2 | 3 | 4;
}

export function GenerationHistory({
  history,
  onSelect,
  onDelete,
  onToggleFavorite,
  className,
  itemClassName,
  layout = "grid",
  columns = 3,
}: GenerationHistoryProps) {
  if (history.length === 0) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 py-8 opacity-40", className)}>
        <Clock className="w-8 h-8" />
        <p className="text-sm">No generations yet</p>
      </div>
    );
  }

  const formatTimestamp = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };

  if (layout === "horizontal") {
    return (
      <div className={cn("flex gap-2 overflow-x-auto pb-2", className)}>
        {history.map((entry) => (
          <button
            key={entry.id}
            onClick={() => onSelect?.(entry)}
            className={cn(
              "relative shrink-0 rounded-md overflow-hidden group",
              "w-16 h-16",
              itemClassName
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={entry.imageUrl}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
          </button>
        ))}
      </div>
    );
  }

  if (layout === "list") {
    return (
      <div className={cn("space-y-2", className)}>
        {history.map((entry) => (
          <button
            key={entry.id}
            onClick={() => onSelect?.(entry)}
            className={cn(
              "w-full flex items-center gap-3 p-2 rounded-lg hover:bg-current/[0.05] transition-colors text-left",
              itemClassName
            )}
          >
            <div className="w-10 h-10 rounded overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={entry.imageUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{entry.modelName}</p>
              <p className="text-[10px] opacity-50">{formatTimestamp(entry.timestamp)}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {onToggleFavorite && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(entry.id);
                  }}
                  className="p-1 hover:bg-current/10 rounded"
                >
                  <Star
                    className={cn("w-3 h-3", entry.favorite && "fill-current")}
                  />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(entry.id);
                  }}
                  className="p-1 hover:bg-red-500/10 rounded text-red-500 opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-2", gridCols[columns], className)}>
      {history.map((entry) => (
        <button
          key={entry.id}
          onClick={() => onSelect?.(entry)}
          className={cn(
            "relative aspect-square rounded-lg overflow-hidden group",
            itemClassName
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={entry.imageUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white text-[10px] truncate">{entry.modelName}</p>
            <p className="text-white/60 text-[9px]">{formatTimestamp(entry.timestamp)}</p>
          </div>
          {entry.favorite && (
            <Star className="absolute top-1.5 right-1.5 w-3 h-3 fill-yellow-400 text-yellow-400" />
          )}
        </button>
      ))}
    </div>
  );
}
