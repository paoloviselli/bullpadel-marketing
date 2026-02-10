"use client";

import { useReducer, useCallback } from "react";
import type {
  GenerationState,
  UploadedImage,
  GenerationResult,
} from "@/types/generation";
import type { OutputFormat } from "@/types/formats";
import type { StyleReference } from "@/types/styles";
import type { ProductCategoryId } from "@/types/category";
import { buildPrompt } from "@/lib/prompts";
import { getCategoryById } from "@/lib/categories";

type Action =
  | { type: "ADD_PRODUCT_IMAGE"; payload: UploadedImage }
  | { type: "REMOVE_PRODUCT_IMAGE"; payload: number }
  | { type: "CLEAR_PRODUCT_IMAGES" }
  | { type: "SET_STYLE"; payload: StyleReference | null }
  | { type: "SET_CATEGORY"; payload: ProductCategoryId | null }
  | { type: "SET_CUSTOM_REFERENCES"; payload: string[] }
  | { type: "SET_FORMAT"; payload: OutputFormat | null }
  | { type: "SET_MODEL"; payload: string | null }
  | { type: "SET_PROMPT"; payload: string }
  | { type: "START_GENERATION" }
  | { type: "GENERATION_SUCCESS"; payload: GenerationResult }
  | { type: "GENERATION_ERROR"; payload: string }
  | { type: "RESET" };

const MAX_PRODUCT_IMAGES = 6;

const initialState: GenerationState = {
  status: "idle",
  productImages: [],
  styleReference: null,
  category: null,
  customReferenceImages: [],
  format: null,
  model: null,
  prompt: "",
  result: null,
  error: null,
};

function reducer(state: GenerationState, action: Action): GenerationState {
  switch (action.type) {
    case "ADD_PRODUCT_IMAGE":
      if (state.productImages.length >= MAX_PRODUCT_IMAGES) return state;
      return {
        ...state,
        productImages: [...state.productImages, action.payload],
        error: null,
      };
    case "REMOVE_PRODUCT_IMAGE":
      return {
        ...state,
        productImages: state.productImages.filter(
          (_, i) => i !== action.payload
        ),
      };
    case "CLEAR_PRODUCT_IMAGES":
      return { ...state, productImages: [] };
    case "SET_STYLE":
      return { ...state, styleReference: action.payload };
    case "SET_CATEGORY":
      return { ...state, category: action.payload };
    case "SET_CUSTOM_REFERENCES":
      return { ...state, customReferenceImages: action.payload };
    case "SET_FORMAT":
      return { ...state, format: action.payload };
    case "SET_MODEL":
      return { ...state, model: action.payload };
    case "SET_PROMPT":
      return { ...state, prompt: action.payload };
    case "START_GENERATION":
      return { ...state, status: "generating", error: null, result: null };
    case "GENERATION_SUCCESS":
      return { ...state, status: "completed", result: action.payload };
    case "GENERATION_ERROR":
      return { ...state, status: "error", error: action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export function useGeneration() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addProductImage = useCallback((image: UploadedImage) => {
    dispatch({ type: "ADD_PRODUCT_IMAGE", payload: image });
  }, []);

  const removeProductImage = useCallback((index: number) => {
    dispatch({ type: "REMOVE_PRODUCT_IMAGE", payload: index });
  }, []);

  const clearProductImages = useCallback(() => {
    dispatch({ type: "CLEAR_PRODUCT_IMAGES" });
  }, []);

  const setStyle = useCallback((style: StyleReference | null) => {
    dispatch({ type: "SET_STYLE", payload: style });
  }, []);

  const setCategory = useCallback((category: ProductCategoryId | null) => {
    dispatch({ type: "SET_CATEGORY", payload: category });
  }, []);

  const setCustomReferenceImages = useCallback((images: string[]) => {
    dispatch({ type: "SET_CUSTOM_REFERENCES", payload: images });
  }, []);

  const setFormat = useCallback((format: OutputFormat | null) => {
    dispatch({ type: "SET_FORMAT", payload: format });
  }, []);

  const setModel = useCallback((model: string | null) => {
    dispatch({ type: "SET_MODEL", payload: model });
  }, []);

  const setPrompt = useCallback((prompt: string) => {
    dispatch({ type: "SET_PROMPT", payload: prompt });
  }, []);

  const generate = useCallback(async () => {
    if (!state.model || !state.format) return;

    dispatch({ type: "START_GENERATION" });

    try {
      // Build the full prompt from style + category + user text
      const category = state.category
        ? getCategoryById(state.category) ?? null
        : null;

      const fullPrompt = buildPrompt({
        style: state.styleReference,
        category,
        userPrompt: state.prompt,
      });

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: state.model,
          prompt: fullPrompt,
          productImages:
            state.productImages.length > 0
              ? state.productImages.map((i) => i.base64)
              : undefined,
          referenceImages:
            state.styleReference?.isCustom &&
            state.customReferenceImages.length > 0
              ? state.customReferenceImages
              : undefined,
          width: state.format.width,
          height: state.format.height,
          aspectRatio: state.format.aspectRatio,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();

      if (!data.imageUrl) {
        throw new Error("No image returned from API");
      }

      const result: GenerationResult = {
        id: crypto.randomUUID(),
        imageUrl: data.imageUrl,
        prompt: fullPrompt,
        model: state.model,
        format: state.format,
        timestamp: Date.now(),
        productImagePreviews: state.productImages.map((i) => i.preview),
        styleReferenceId: state.styleReference?.id,
        categoryId: state.category ?? undefined,
      };

      dispatch({ type: "GENERATION_SUCCESS", payload: result });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      dispatch({ type: "GENERATION_ERROR", payload: message });
      return null;
    }
  }, [
    state.model,
    state.format,
    state.prompt,
    state.productImages,
    state.styleReference,
    state.category,
    state.customReferenceImages,
  ]);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  // Prompt is NOT required — style + category is sufficient for zero-prompt generation
  const canGenerate =
    state.model !== null &&
    state.format !== null &&
    state.status !== "generating";

  return {
    state,
    addProductImage,
    removeProductImage,
    clearProductImages,
    setStyle,
    setCategory,
    setCustomReferenceImages,
    setFormat,
    setModel,
    setPrompt,
    generate,
    reset,
    canGenerate,
  };
}
