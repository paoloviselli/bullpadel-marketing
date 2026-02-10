"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, RefreshCw, ImageIcon } from "lucide-react";
import type { GenerationResult as GenerationResultType } from "@/types/generation";
import type { LogoPosition } from "./brand-overlay";
import { useCallback } from "react";

interface LogoOverlayConfig {
  src: string;
  position: LogoPosition;
  opacity: number; // 0.5 to 1.0
}

interface GenerationResultProps {
  result: GenerationResultType | null;
  isGenerating: boolean;
  error: string | null;
  onDownload?: () => void;
  onRegenerate?: () => void;
  className?: string;
  imageClassName?: string;
  showActions?: boolean;
  placeholder?: React.ReactNode;
  logoOverlay?: LogoOverlayConfig;
}

const LOGO_POSITION_STYLES: Record<LogoPosition, string> = {
  tl: "top-[3%] left-[3%]",
  tr: "top-[3%] right-[3%]",
  bl: "bottom-[3%] left-[3%]",
  br: "bottom-[3%] right-[3%]",
  cb: "bottom-[3%] left-1/2 -translate-x-1/2",
};

export function GenerationResult({
  result,
  isGenerating,
  error,
  onDownload,
  onRegenerate,
  className,
  imageClassName,
  showActions = true,
  placeholder,
  logoOverlay,
}: GenerationResultProps) {
  const handleDownload = useCallback(() => {
    if (!result?.imageUrl) return;
    if (onDownload) {
      onDownload();
      return;
    }

    const link = document.createElement("a");
    link.href = result.imageUrl;
    link.download = `mrh-sport-${result.format.id}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [result, onDownload]);

  if (isGenerating) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-4",
          className
        )}
      >
        <Skeleton
          className={cn("w-full aspect-square rounded-lg", imageClassName)}
        />
        <div className="flex items-center gap-2 text-sm text-[#999]">
          <div className="w-4 h-4 border-2 border-[#ccc] border-t-[#1a1a1a] rounded-full animate-spin" />
          <span>Generating your image...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3 p-8",
          className
        )}
      >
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
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-3",
          className
        )}
      >
        {placeholder || (
          <>
            <ImageIcon className="w-12 h-12 text-[#ccc]" />
            <p className="text-sm text-[#aaa] text-center">
              Your generated image will appear here
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        className={cn(
          "relative rounded-lg overflow-hidden",
          imageClassName
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={result.imageUrl}
          alt="Generated marketing asset"
          className="w-full h-full object-contain"
        />
        {/* Logo overlay preview */}
        {logoOverlay && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={logoOverlay.src}
            alt="Brand logo"
            className={cn(
              "absolute w-[12%] h-auto pointer-events-none",
              LOGO_POSITION_STYLES[logoOverlay.position]
            )}
            style={{ opacity: logoOverlay.opacity }}
          />
        )}
      </div>
      {showActions && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </Button>
          {onRegenerate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRegenerate}
              className="gap-1.5 ml-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
