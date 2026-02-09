"use client";

import { useImageUpload } from "@/hooks/use-image-upload";
import { cn } from "@/lib/utils";
import { Upload, X, ImageIcon } from "lucide-react";
import { useEffect } from "react";
import type { UploadedImage } from "@/types/generation";

interface ImageUploaderProps {
  value: UploadedImage | null;
  onChange: (image: UploadedImage | null) => void;
  className?: string;
  dropzoneClassName?: string;
  previewClassName?: string;
  compact?: boolean;
}

export function ImageUploader({
  value,
  onChange,
  className,
  dropzoneClassName,
  previewClassName,
  compact = false,
}: ImageUploaderProps) {
  const {
    upload,
    isProcessing,
    error,
    handleFile,
    handleDrop,
    handleDragOver,
    clear,
    openFilePicker,
    inputRef,
  } = useImageUpload();

  useEffect(() => {
    if (upload && upload !== value) {
      onChange(upload);
    }
  }, [upload, onChange, value]);

  const handleClear = () => {
    clear();
    onChange(null);
  };

  const displayImage = value || upload;

  return (
    <div className={cn("relative", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {displayImage ? (
        <div className={cn("relative group", previewClassName)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayImage.preview}
            alt={displayImage.name}
            className="w-full h-full object-contain rounded-md"
          />
          <button
            onClick={handleClear}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          {!compact && (
            <p className="mt-2 text-xs opacity-60 truncate">
              {displayImage.name} ({(displayImage.size / 1024).toFixed(0)} KB)
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={openFilePicker}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={cn(
            "w-full flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-lg transition-colors cursor-pointer",
            "hover:border-current/30 hover:bg-current/[0.02]",
            compact ? "p-4" : "p-8",
            isProcessing && "opacity-50 pointer-events-none",
            dropzoneClassName
          )}
        >
          {isProcessing ? (
            <div className="w-6 h-6 border-2 border-current/30 border-t-current rounded-full animate-spin" />
          ) : compact ? (
            <ImageIcon className="w-5 h-5 opacity-40" />
          ) : (
            <Upload className="w-8 h-8 opacity-40" />
          )}
          {!compact && (
            <>
              <span className="text-sm font-medium">
                Drop your product image here
              </span>
              <span className="text-xs opacity-50">
                PNG, JPEG, or WebP up to 10MB
              </span>
            </>
          )}
          {compact && (
            <span className="text-xs opacity-50">Upload image</span>
          )}
        </button>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
