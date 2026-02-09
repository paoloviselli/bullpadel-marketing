"use client";

import { cn } from "@/lib/utils";
import { estimateCost } from "@/lib/openrouter";
import type { OpenRouterModel } from "@/types/openrouter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ModelSelectorProps {
  models: OpenRouterModel[];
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
  if (isLoading) {
    return <Skeleton className={cn("h-10 w-full rounded-md", className)} />;
  }

  if (models.length === 0) {
    return (
      <div className={cn("text-sm opacity-50 py-2", className)}>
        No image generation models available. Check your API key.
      </div>
    );
  }

  return (
    <Select value={selected || undefined} onValueChange={onSelect}>
      <SelectTrigger className={cn("w-full", className)}>
        <SelectValue placeholder="Select a model..." />
      </SelectTrigger>
      <SelectContent>
        {models.map((model) => (
          <SelectItem key={model.id} value={model.id}>
            <div className="flex items-center gap-2 w-full">
              <span className="truncate">{model.name}</span>
              <Badge variant="secondary" className="ml-auto text-[10px] shrink-0">
                {estimateCost(model)}
              </Badge>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
