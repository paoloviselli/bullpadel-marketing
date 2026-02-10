"use client";

import { cn } from "@/lib/utils";
import type { FalModel } from "@/lib/models";

interface ModelSelectorProps {
  models: FalModel[];
  selected: string | null;
  onSelect: (modelId: string) => void;
  isLoading: boolean;
  className?: string;
}

export function ModelSelector({
  models,
  selected,
  onSelect,
  isLoading,
  className,
}: ModelSelectorProps) {
  if (models.length === 0) {
    return (
      <div className={cn("text-sm opacity-50 py-2", className)}>
        No models available
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      {models.map((model) => {
        const isSelected = selected === model.id;
        return (
          <button
            key={model.id}
            onClick={() => onSelect(model.id)}
            className={cn(
              "w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-all border",
              isSelected
                ? "border-[#1a1a1a]/20 bg-[#1a1a1a]/[0.04]"
                : "border-transparent hover:bg-black/[0.02]"
            )}
          >
            <div
              className={cn(
                "mt-0.5 w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors",
                isSelected
                  ? "border-[#1a1a1a]"
                  : "border-[#ccc]"
              )}
            >
              {isSelected && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#1a1a1a]" />
              )}
            </div>
            <div className="min-w-0">
              <p className={cn(
                "text-xs font-medium leading-tight",
                isSelected ? "text-[#1a1a1a]" : "text-[#666]"
              )}>
                {model.name}
              </p>
              <p className="text-[10px] text-[#aaa] leading-tight mt-0.5 truncate">
                {model.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
