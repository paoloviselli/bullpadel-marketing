"use client";

import { cn } from "@/lib/utils";
import { OUTPUT_FORMATS } from "@/lib/formats";
import type { OutputFormat } from "@/types/formats";

interface FormatPickerProps {
  selected: OutputFormat | null;
  onSelect: (format: OutputFormat) => void;
  className?: string;
  compact?: boolean;
}

export function FormatPicker({
  selected,
  onSelect,
  className,
  compact = false,
}: FormatPickerProps) {
  const getAspectStyle = (format: OutputFormat) => {
    const [w, h] = format.aspectRatio.split(":").map(Number);
    const maxH = compact ? 40 : 56;
    const aspectW = (w / h) * maxH;
    return {
      width: `${Math.min(aspectW, compact ? 50 : 70)}px`,
      height: `${maxH}px`,
    };
  };

  return (
    <div className={cn("flex gap-3 flex-wrap", className)}>
      {OUTPUT_FORMATS.map((format) => (
        <button
          key={format.id}
          onClick={() => onSelect(format)}
          className={cn(
            "flex flex-col items-center gap-2 rounded-lg border-2 transition-all",
            compact ? "p-2" : "p-3",
            selected?.id === format.id
              ? "border-current bg-current/5"
              : "border-transparent bg-current/[0.03] hover:bg-current/[0.06]"
          )}
        >
          <div
            className={cn(
              "rounded border border-current/20 transition-colors",
              selected?.id === format.id && "border-current/50 bg-current/10"
            )}
            style={getAspectStyle(format)}
          />
          <div className="text-center">
            <p className={cn("font-medium", compact ? "text-[10px]" : "text-xs")}>
              {format.label}
            </p>
            {!compact && (
              <p className="text-[10px] opacity-50">{format.name}</p>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}
