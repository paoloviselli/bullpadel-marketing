"use client";

import { cn } from "@/lib/utils";
import { ImageUploader } from "./image-uploader";
import { Slider } from "@/components/ui/slider";
import type { UploadedImage } from "@/types/generation";

export type LogoPosition = "tl" | "tr" | "bl" | "br" | "cb";

interface BrandOverlayProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  logoImage: UploadedImage | null;
  onLogoChange: (image: UploadedImage | null) => void;
  position: LogoPosition;
  onPositionChange: (position: LogoPosition) => void;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
  className?: string;
}

const POSITION_LABELS: Record<LogoPosition, string> = {
  tl: "TL",
  tr: "TR",
  bl: "BL",
  br: "BR",
  cb: "CB",
};

export function BrandOverlay({
  enabled,
  onToggle,
  logoImage,
  onLogoChange,
  position,
  onPositionChange,
  opacity,
  onOpacityChange,
  className,
}: BrandOverlayProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <button
          role="switch"
          aria-checked={enabled}
          onClick={() => onToggle(!enabled)}
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
            enabled ? "bg-[#1a1a1a]/30" : "bg-black/10"
          )}
        >
          <span
            className={cn(
              "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#1a1a1a] shadow-sm transition-transform mt-0.5",
              enabled ? "translate-x-[18px]" : "translate-x-0.5"
            )}
          />
        </button>
        <span className="text-xs text-[#666]">Add brand logo</span>
      </label>

      {enabled && (
        <div className="space-y-3 pl-0.5">
          {/* Logo upload */}
          <ImageUploader
            value={logoImage}
            onChange={onLogoChange}
            compact
            dropzoneClassName="border-[#e0e0e0] hover:border-[#bbb] bg-[#fafafa]"
            previewClassName="h-[60px] rounded-md overflow-hidden bg-[#fafafa]"
          />

          {/* Position picker */}
          <div>
            <p className="text-[10px] text-[#999] mb-1.5">Position</p>
            <div className="flex gap-1.5">
              {(Object.keys(POSITION_LABELS) as LogoPosition[]).map((pos) => (
                <button
                  key={pos}
                  onClick={() => onPositionChange(pos)}
                  className={cn(
                    "w-8 h-7 rounded text-[10px] font-medium transition-all",
                    position === pos
                      ? "bg-[#1a1a1a]/10 text-[#1a1a1a] border border-[#1a1a1a]/20"
                      : "bg-black/[0.03] text-[#999] hover:bg-black/[0.06] border border-transparent"
                  )}
                >
                  {POSITION_LABELS[pos]}
                </button>
              ))}
            </div>
          </div>

          {/* Opacity slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[10px] text-[#999]">Opacity</p>
              <p className="text-[10px] text-[#999]">{opacity}%</p>
            </div>
            <Slider
              value={[opacity]}
              onValueChange={([v]) => onOpacityChange(v)}
              min={50}
              max={100}
              step={5}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
