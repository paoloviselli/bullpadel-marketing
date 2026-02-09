"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Save, RefreshCw, ImageIcon } from "lucide-react";
import type { GenerationResult as GenerationResultType } from "@/types/generation";
import { useCallback } from "react";

interface GenerationResultProps {
  result: GenerationResultType | null;
  isGenerating: boolean;
  error: string | null;
  onDownload?: () => void;
  onSave?: () => void;
  onRegenerate?: () => void;
  className?: string;
  imageClassName?: string;
  showActions?: boolean;
  placeholder?: React.ReactNode;
}

export function GenerationResult({
  result,
  isGenerating,
  error,
  onDownload,
  onSave,
  onRegenerate,
  className,
  imageClassName,
  showActions = true,
  placeholder,
}: GenerationResultProps) {
  const handleDownload = useCallback(() => {
    if (!result?.imageUrl) return;
    if (onDownload) {
      onDownload();
      return;
    }

    const link = document.createElement("a");
    link.href = result.imageUrl;
    link.download = `bull-studio-${result.format.id}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [result, onDownload]);

  if (isGenerating) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
        <Skeleton className={cn("w-full aspect-square rounded-lg", imageClassName)} />
        <div className="flex items-center gap-2 text-sm opacity-60">
          <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
          <span>Generating your image...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3 p-8", className)}>
        <div className="text-sm text-red-500 text-center">{error}</div>
        {onRegenerate && (
          <Button variant="outline" size="sm" onClick={onRegenerate}>
            <RefreshCw className="w-3.5 h-3.5 mr-2" />
            Try Again
          </Button>
        )}
      </div>
    );
  }

  if (!result) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
        {placeholder || (
          <>
            <ImageIcon className="w-12 h-12 opacity-15" />
            <p className="text-sm opacity-40 text-center">
              Your generated image will appear here
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className={cn("relative rounded-lg overflow-hidden", imageClassName)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={result.imageUrl}
          alt="Generated marketing asset"
          className="w-full h-full object-contain"
        />
      </div>
      {showActions && (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Download
          </Button>
          {onSave && (
            <Button variant="outline" size="sm" onClick={onSave} className="gap-1.5">
              <Save className="w-3.5 h-3.5" />
              Save
            </Button>
          )}
          {onRegenerate && (
            <Button variant="ghost" size="sm" onClick={onRegenerate} className="gap-1.5 ml-auto">
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
