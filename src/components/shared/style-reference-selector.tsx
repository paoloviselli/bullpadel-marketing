"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { STYLE_REFERENCES } from "@/lib/styles";
import type { StyleReference } from "@/types/styles";

interface StyleReferenceSelectorProps {
  selected: StyleReference | null;
  onSelect: (style: StyleReference) => void;
  className?: string;
  columns?: 2 | 3 | 4 | 6;
  compact?: boolean;
}

export function StyleReferenceSelector({
  selected,
  onSelect,
  className,
  columns = 3,
  compact = false,
}: StyleReferenceSelectorProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    6: "grid-cols-6",
  };

  return (
    <div className={cn("grid gap-3", gridCols[columns], className)}>
      {STYLE_REFERENCES.map((style) => (
        <button
          key={style.id}
          onClick={() => onSelect(style)}
          className={cn(
            "relative group rounded-lg overflow-hidden transition-all",
            "ring-2 ring-transparent",
            selected?.id === style.id && "ring-current",
            compact ? "aspect-square" : "aspect-[4/3]"
          )}
        >
          <div
            className="absolute inset-0"
            style={{ background: style.gradient }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={style.imagePath}
            alt={style.name}
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-2">
            <p className="text-white text-xs font-medium truncate">
              {style.name}
            </p>
            {!compact && (
              <p className="text-white/60 text-[10px] truncate">
                {style.description}
              </p>
            )}
          </div>
          {selected?.id === style.id && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center">
              <Check className="w-3 h-3 text-black" />
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
