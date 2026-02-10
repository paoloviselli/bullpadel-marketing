"use client";

import { cn } from "@/lib/utils";
import { Check, Upload, Plus, X } from "lucide-react";
import { STYLE_REFERENCES } from "@/lib/styles";
import type { StyleReference } from "@/types/styles";
import { useCallback, useRef } from "react";

interface StyleReferenceSelectorProps {
  selected: StyleReference | null;
  onSelect: (style: StyleReference) => void;
  onCustomReferencesChange?: (images: string[]) => void;
  customReferenceImages?: string[];
  className?: string;
  columns?: 2 | 3 | 4 | 6;
  compact?: boolean;
}

export function StyleReferenceSelector({
  selected,
  onSelect,
  onCustomReferencesChange,
  customReferenceImages = [],
  className,
  columns = 3,
  compact = false,
}: StyleReferenceSelectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    6: "grid-cols-6",
  };

  const handleCustomImageAdd = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      const remaining = 4 - customReferenceImages.length;
      const toProcess = files.slice(0, remaining);

      toProcess.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          onCustomReferencesChange?.([...customReferenceImages, base64]);
        };
        reader.readAsDataURL(file);
      });

      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [customReferenceImages, onCustomReferencesChange]
  );

  const removeCustomImage = useCallback(
    (index: number) => {
      const next = customReferenceImages.filter((_, i) => i !== index);
      onCustomReferencesChange?.(next);
    },
    [customReferenceImages, onCustomReferencesChange]
  );

  return (
    <div className={cn("space-y-3", className)}>
      <div className={cn("grid gap-1.5", gridCols[columns])}>
        {STYLE_REFERENCES.map((style) => (
          <button
            key={style.id}
            onClick={() => onSelect(style)}
            className={cn(
              "relative group rounded-lg overflow-hidden transition-all",
              "ring-2 ring-transparent",
              selected?.id === style.id && "ring-[#1a1a1a]/40",
              compact ? "aspect-[4/3]" : "aspect-[4/3]"
            )}
          >
            {style.isCustom ? (
              /* Custom style tile */
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 border border-dashed border-[#ccc] rounded-lg bg-black/[0.02]">
                <Upload className="w-3.5 h-3.5 text-[#999]" />
                <p className="text-[9px] text-[#999]">Custom</p>
              </div>
            ) : (
              /* Standard style tile */
              <>
                <div
                  className="absolute inset-0"
                  style={{ background: style.gradient }}
                />
                {style.imagePath && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={style.imagePath}
                    alt={style.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-1.5">
                  <p className="text-white text-[9px] font-medium truncate">
                    {style.name}
                  </p>
                </div>
              </>
            )}
            {selected?.id === style.id && (
              <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#1a1a1a] flex items-center justify-center">
                <Check className="w-2 h-2 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Custom reference images upload zone */}
      {selected?.isCustom && (
        <div className="space-y-2">
          <p className="text-[10px] text-[#999]">
            Reference images ({customReferenceImages.length}/4)
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {customReferenceImages.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-md overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`Reference ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removeCustomImage(i)}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-2.5 h-2.5 text-white" />
                </button>
              </div>
            ))}
            {customReferenceImages.length < 4 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-md border border-dashed border-[#ccc] flex items-center justify-center hover:border-[#999] transition-colors bg-black/[0.02]"
              >
                <Plus className="w-4 h-4 text-[#aaa]" />
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={handleCustomImageAdd}
          />
        </div>
      )}
    </div>
  );
}
