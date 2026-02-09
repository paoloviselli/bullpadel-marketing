"use client";

import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { useState, useCallback } from "react";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  productDescription?: string;
  styleName?: string;
  formatName?: string;
  className?: string;
  textareaClassName?: string;
  rows?: number;
}

export function PromptEditor({
  value,
  onChange,
  productDescription,
  styleName,
  formatName,
  className,
  textareaClassName,
  rows = 4,
}: PromptEditorProps) {
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleSuggest = useCallback(async () => {
    setIsSuggesting(true);
    try {
      const res = await fetch("/api/suggest-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productDescription: productDescription || "Bull Padel product",
          styleName: styleName || "professional product photography",
          formatName: formatName || "social media post",
        }),
      });

      if (!res.ok) throw new Error("Failed to suggest prompt");

      const data = await res.json();
      if (data.prompt) {
        onChange(data.prompt);
      }
    } catch {
      // Silently fail — user can write their own prompt
    } finally {
      setIsSuggesting(false);
    }
  }, [productDescription, styleName, formatName, onChange]);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleSuggest}
          disabled={isSuggesting}
          className="h-7 text-xs gap-1.5"
        >
          {isSuggesting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          {isSuggesting ? "Generating..." : "AI Suggest"}
        </Button>
        <span className="text-[10px] opacity-40">
          {value.length} chars
        </span>
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe the marketing image you want to create..."
        rows={rows}
        className={cn("resize-none", textareaClassName)}
      />
    </div>
  );
}
