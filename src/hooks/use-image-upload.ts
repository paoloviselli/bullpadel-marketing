"use client";

import { useState, useRef, useCallback } from "react";
import type { UploadedImage } from "@/types/generation";

const MAX_SIZE_MB = 10;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function useImageUpload() {
  const [upload, setUpload] = useState<UploadedImage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPEG, or WebP image");
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large. Maximum size is ${MAX_SIZE_MB}MB`);
      return;
    }

    setIsProcessing(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const preview = URL.createObjectURL(file);

      setUpload({
        base64,
        preview,
        name: file.name,
        size: file.size,
      });
    } catch {
      setError("Failed to process image");
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleFile = useCallback(
    (file: File) => processFile(file),
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const clear = useCallback(() => {
    if (upload?.preview) {
      URL.revokeObjectURL(upload.preview);
    }
    setUpload(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [upload]);

  const openFilePicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return {
    upload,
    isProcessing,
    error,
    handleFile,
    handleDrop,
    handleDragOver,
    clear,
    openFilePicker,
    inputRef,
  };
}
