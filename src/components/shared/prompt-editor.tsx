"use client";

import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useCallback } from "react";
import { suggestPrompt } from "@/lib/prompts";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  styleName?: string;
  categoryName?: string;
  formatName?: string;
  className?: string;
  textareaClassName?: string;
  rows?: number;
}

export function PromptEditor({
  value,
  onChange,
  styleName,
  categoryName,
  className,
  textareaClassName,
  rows = 3,
}: PromptEditorProps) {
  const handleSuggest = useCallback(() => {
    const suggestion = suggestPrompt({
      styleName: styleName || "Editorial",
      categoryName: categoryName || "footwear",
    });
    onChange(suggestion);
  }, [styleName, categoryName, onChange]);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleSuggest}
          className="h-7 text-xs gap-1.5 text-[#999] hover:text-[#1a1a1a]"
        >
          <Sparkles className="w-3 h-3" />
          AI Suggest
        </Button>
        <span className="text-[10px] text-[#aaa]">
          {value.length > 0 ? `${value.length} chars` : "optional"}
        </span>
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Optional: describe what you want (or leave blank for auto-generated prompt)..."
        rows={rows}
        className={cn("resize-none", textareaClassName)}
      />
    </div>
  );
}
