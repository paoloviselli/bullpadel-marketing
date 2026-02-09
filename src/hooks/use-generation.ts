"use client";

import { useReducer, useCallback } from "react";
import type { GenerationState, UploadedImage, GenerationResult } from "@/types/generation";
import type { OutputFormat } from "@/types/formats";
import type { StyleReference } from "@/types/styles";

type Action =
  | { type: "SET_PRODUCT_IMAGE"; payload: UploadedImage | null }
  | { type: "SET_STYLE"; payload: StyleReference | null }
  | { type: "SET_FORMAT"; payload: OutputFormat | null }
  | { type: "SET_MODEL"; payload: string | null }
  | { type: "SET_PROMPT"; payload: string }
  | { type: "START_GENERATION" }
  | { type: "GENERATION_SUCCESS"; payload: GenerationResult }
  | { type: "GENERATION_ERROR"; payload: string }
  | { type: "RESET" };

const initialState: GenerationState = {
  status: "idle",
  productImage: null,
  styleReference: null,
  format: null,
  model: null,
  prompt: "",
  result: null,
  error: null,
};

function reducer(state: GenerationState, action: Action): GenerationState {
  switch (action.type) {
    case "SET_PRODUCT_IMAGE":
      return { ...state, productImage: action.payload, error: null };
    case "SET_STYLE":
      return { ...state, styleReference: action.payload };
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

  const setProductImage = useCallback((image: UploadedImage | null) => {
    dispatch({ type: "SET_PRODUCT_IMAGE", payload: image });
  }, []);

  const setStyle = useCallback((style: StyleReference | null) => {
    dispatch({ type: "SET_STYLE", payload: style });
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
    if (!state.model || !state.prompt || !state.format) return;

    dispatch({ type: "START_GENERATION" });

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: state.model,
          prompt: state.prompt,
          productImage: state.productImage?.base64,
          styleReference: undefined,
          imageConfig: {
            aspect_ratio: state.format.apiAspectRatio,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();

      const imageUrl =
        data.choices?.[0]?.message?.images?.[0]?.image_url?.url ||
        data.choices?.[0]?.message?.content;

      if (!imageUrl) {
        throw new Error("No image returned from API");
      }

      const result: GenerationResult = {
        id: crypto.randomUUID(),
        imageUrl,
        prompt: state.prompt,
        model: state.model,
        format: state.format,
        timestamp: Date.now(),
        productImagePreview: state.productImage?.preview,
        styleReferenceId: state.styleReference?.id,
      };

      dispatch({ type: "GENERATION_SUCCESS", payload: result });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      dispatch({ type: "GENERATION_ERROR", payload: message });
      return null;
    }
  }, [state.model, state.prompt, state.format, state.productImage, state.styleReference]);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const canGenerate =
    state.model !== null &&
    state.prompt.trim().length > 0 &&
    state.format !== null &&
    state.status !== "generating";

  return {
    state,
    setProductImage,
    setStyle,
    setFormat,
    setModel,
    setPrompt,
    generate,
    reset,
    canGenerate,
  };
}
