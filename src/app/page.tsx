"use client";

import { useEffect, useCallback, useRef, useMemo, useState } from "react";
import { useGeneration } from "@/hooks/use-generation";
import { useModels } from "@/hooks/use-models";
import { useGenerationHistory } from "@/hooks/use-generation-history";
import { StyleReferenceSelector } from "@/components/shared/style-reference-selector";
import { FormatPicker } from "@/components/shared/format-picker";
import { ModelSelector } from "@/components/shared/model-selector";
import { PromptEditor } from "@/components/shared/prompt-editor";
import { GenerationResult } from "@/components/shared/generation-result";
import { GenerationHistory } from "@/components/shared/generation-history";
import { CategorySelector } from "@/components/shared/category-selector";
import { BrandOverlay, type LogoPosition } from "@/components/shared/brand-overlay";
import { compositeLogoOverlay } from "@/lib/canvas-overlay";
import { getCategoryById } from "@/lib/categories";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Zap,
  Keyboard,
  Download,
  Heart,
  RefreshCw,
  ImageIcon,
  Command,
  Plus,
  X,
} from "lucide-react";
import type { HistoryEntry } from "@/types/history";
import type { UploadedImage } from "@/types/generation";

export default function HomePage() {
  const {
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
  } = useGeneration();

  const { models, isLoading: modelsLoading } = useModels();
  const {
    history,
    favorites,
    addEntry,
    removeEntry,
    toggleFavorite,
  } = useGenerationHistory();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Brand overlay state (persists across generations)
  const [brandOverlay, setBrandOverlay] = useState({
    enabled: false,
    logoImage: null as UploadedImage | null,
    position: "br" as LogoPosition,
    opacity: 80,
  });

  // Auto-select first model when loaded
  useEffect(() => {
    if (models.length > 0 && !state.model) {
      setModel(models[0].id);
    }
  }, [models, state.model, setModel]);

  // Get the current model object for display
  const currentModel = useMemo(
    () => models.find((m) => m.id === state.model),
    [models, state.model]
  );

  // Handle generation completion -> auto-add to history
  const previousResultRef = useRef(state.result);
  useEffect(() => {
    if (state.result && state.result !== previousResultRef.current) {
      previousResultRef.current = state.result;
      const entry: HistoryEntry = {
        id: state.result.id,
        imageUrl: state.result.imageUrl,
        prompt: state.result.prompt,
        model: state.result.model,
        modelName: currentModel?.name || state.result.model,
        format: state.result.format,
        styleReferenceId: state.result.styleReferenceId || null,
        productImagePreviews: state.result.productImagePreviews || [],
        timestamp: state.result.timestamp,
        favorite: false,
      };
      addEntry(entry);
    }
  }, [state.result, currentModel, addEntry]);

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return;
    await generate();
  }, [canGenerate, generate]);

  const handleDownload = useCallback(async () => {
    if (!state.result?.imageUrl) return;

    try {
      let blob: Blob;
      if (brandOverlay.enabled && brandOverlay.logoImage) {
        blob = await compositeLogoOverlay({
          imageUrl: state.result.imageUrl,
          logoBase64: brandOverlay.logoImage.base64,
          position: brandOverlay.position,
          opacity: brandOverlay.opacity / 100,
          imageWidth: state.format?.width || 1080,
          imageHeight: state.format?.height || 1080,
        });
      } else {
        const response = await fetch(state.result.imageUrl);
        blob = await response.blob();
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `mrh-sport-${state.result.format.id}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: direct download
      const link = document.createElement("a");
      link.href = state.result.imageUrl;
      link.download = `mrh-sport-${state.result.format.id}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [state.result, state.format, brandOverlay]);

  const handleToggleFavoriteResult = useCallback(() => {
    if (!state.result) return;
    toggleFavorite(state.result.id);
  }, [state.result, toggleFavorite]);

  const handleHistorySelect = useCallback(
    (entry: HistoryEntry) => {
      setPrompt(entry.prompt);
      setModel(entry.model);
    },
    [setPrompt, setModel]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key === "g") {
        e.preventDefault();
        handleGenerate();
        return;
      }
      if (isMod && e.key === "u") {
        e.preventDefault();
        fileInputRef.current?.click();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        reset();
        return;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGenerate, reset]);

  const statusText = useMemo(() => {
    if (state.status === "generating") return "Generating...";
    if (state.status === "error") return "Error";
    if (state.status === "completed") return "Completed";
    return "Ready";
  }, [state.status]);

  const statusColor = useMemo(() => {
    if (state.status === "generating") return "#3b82f6";
    if (state.status === "error") return "#ef4444";
    if (state.status === "completed") return "#22c55e";
    return "#22c55e";
  }, [state.status]);

  // Resolve category name for prompt editor
  const categoryName = useMemo(() => {
    if (!state.category) return undefined;
    return getCategoryById(state.category)?.name;
  }, [state.category]);

  // Logo overlay config for preview
  const logoOverlayConfig = useMemo(() => {
    if (!brandOverlay.enabled || !brandOverlay.logoImage) return undefined;
    return {
      src: brandOverlay.logoImage.preview,
      position: brandOverlay.position,
      opacity: brandOverlay.opacity / 100,
    };
  }, [brandOverlay]);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="h-screen flex flex-col overflow-hidden">
        {/* ================================================================ */}
        {/* HEADER                                                           */}
        {/* ================================================================ */}
        <header className="h-14 shrink-0 flex items-center justify-between px-4 border-b border-[#e5e5e5] bg-white">
          {/* Left: Logo */}
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mrh-sport.png"
              alt="MRH Sport"
              className="h-7 w-auto"
            />
            <div className="w-px h-5 bg-[#e0e0e0]" />
            <span className="text-[12px] font-medium text-[#999] font-[family-name:var(--font-inter)]">
              AI Asset Generator
            </span>
          </div>

          {/* Center: Model info */}
          <div className="hidden md:flex items-center gap-2">
            {currentModel && (
              <span className="text-[11px] font-[family-name:var(--font-jetbrains)] text-[#aaa]">
                {currentModel.name}
              </span>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-[#aaa] hover:text-[#1a1a1a] hover:bg-black/5"
                  onClick={() => setShowShortcuts(!showShortcuts)}
                >
                  <Keyboard className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Keyboard shortcuts
              </TooltipContent>
            </Tooltip>

            <Button
              onClick={handleGenerate}
              disabled={!canGenerate}
              size="sm"
              className="h-8 gap-2 text-xs font-medium text-white bg-[#1a1a1a] hover:bg-[#333] disabled:opacity-30 disabled:bg-[#ccc]"
            >
              <Zap className="w-3.5 h-3.5" />
              Generate
              <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-[family-name:var(--font-jetbrains)] px-1 py-0.5 rounded bg-white/10 opacity-60">
                <Command className="w-2.5 h-2.5" />G
              </kbd>
            </Button>
          </div>
        </header>

        {/* Shortcuts overlay */}
        {showShortcuts && (
          <div
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
            onClick={() => setShowShortcuts(false)}
          >
            <div
              className="rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl bg-white border border-[#e5e5e5]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-[family-name:var(--font-syne)] font-bold text-sm uppercase tracking-wider mb-4 text-[#1a1a1a]">
                Keyboard Shortcuts
              </h3>
              <div className="space-y-3">
                {[
                  { keys: ["Ctrl", "G"], action: "Generate image" },
                  { keys: ["Ctrl", "U"], action: "Upload product image" },
                  { keys: ["Esc"], action: "Reset all fields" },
                ].map(({ keys, action }) => (
                  <div
                    key={action}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-[#666]">{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((key) => (
                        <kbd
                          key={key}
                          className="text-[11px] font-[family-name:var(--font-jetbrains)] px-2 py-1 rounded bg-[#f5f5f5] border border-[#e0e0e0] text-[#555]"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10px] text-[#aaa]">
                Use Cmd on macOS, Ctrl on Windows/Linux
              </p>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* MAIN CONTENT — Three columns                                     */}
        {/* ================================================================ */}
        <div className="flex-1 flex overflow-hidden">
          {/* -------------------------------------------------------------- */}
          {/* LEFT PANEL — 280px                                              */}
          {/* -------------------------------------------------------------- */}
          <aside className="w-[280px] shrink-0 border-r border-[#e5e5e5] flex flex-col bg-white overflow-hidden">
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
              <div className="p-4 space-y-5">
                {/* Product Images (multi-angle) */}
                <section>
                  <div className="flex items-center justify-between mb-2.5">
                    <SectionLabel className="mb-0">Product Images</SectionLabel>
                    {state.productImages.length > 0 && (
                      <button
                        onClick={clearProductImages}
                        className="text-[10px] text-[#aaa] hover:text-[#666] transition-colors"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {state.productImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-md overflow-hidden bg-[#fafafa] border border-[#e0e0e0] group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.preview}
                          alt={img.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => removeProductImage(idx)}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                    {state.productImages.length < 6 && (
                      <label className="aspect-square rounded-md border border-dashed border-[#d0d0d0] hover:border-[#aaa] bg-[#fafafa] hover:bg-[#f0f0f0] flex flex-col items-center justify-center cursor-pointer transition-colors">
                        <Plus className="w-4 h-4 text-[#aaa]" />
                        <span className="text-[9px] text-[#aaa] mt-0.5">
                          Add
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            files.forEach((file) => {
                              const reader = new FileReader();
                              reader.onload = () => {
                                const base64 = reader.result as string;
                                const preview = URL.createObjectURL(file);
                                addProductImage({
                                  base64,
                                  preview,
                                  name: file.name,
                                  size: file.size,
                                });
                              };
                              reader.readAsDataURL(file);
                            });
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>
                  {state.productImages.length === 0 && (
                    <p className="text-[10px] text-[#bbb] mt-1.5">
                      Upload up to 6 product images (multiple angles)
                    </p>
                  )}
                </section>

                {/* Product Category */}
                <section>
                  <SectionLabel>Category</SectionLabel>
                  <CategorySelector
                    selected={state.category}
                    onSelect={setCategory}
                  />
                </section>

                {/* Style Reference */}
                <section>
                  <SectionLabel>Style</SectionLabel>
                  <StyleReferenceSelector
                    selected={state.styleReference}
                    onSelect={setStyle}
                    onCustomReferencesChange={setCustomReferenceImages}
                    customReferenceImages={state.customReferenceImages}
                    columns={3}
                    compact
                  />
                </section>

                {/* Output Format */}
                <section>
                  <SectionLabel>Format</SectionLabel>
                  <FormatPicker
                    selected={state.format}
                    onSelect={setFormat}
                    compact
                  />
                </section>

                {/* Model Selection */}
                <section>
                  <SectionLabel>Model</SectionLabel>
                  <ModelSelector
                    models={models}
                    selected={state.model}
                    onSelect={setModel}
                    isLoading={modelsLoading}
                  />
                </section>

                {/* Brand Logo Overlay */}
                <section>
                  <SectionLabel>Brand Overlay</SectionLabel>
                  <BrandOverlay
                    enabled={brandOverlay.enabled}
                    onToggle={(enabled) =>
                      setBrandOverlay((prev) => ({ ...prev, enabled }))
                    }
                    logoImage={brandOverlay.logoImage}
                    onLogoChange={(logoImage) =>
                      setBrandOverlay((prev) => ({ ...prev, logoImage }))
                    }
                    position={brandOverlay.position}
                    onPositionChange={(position) =>
                      setBrandOverlay((prev) => ({ ...prev, position }))
                    }
                    opacity={brandOverlay.opacity}
                    onOpacityChange={(opacity) =>
                      setBrandOverlay((prev) => ({ ...prev, opacity }))
                    }
                  />
                </section>

                {/* Generate button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className="w-full h-10 gap-2 font-medium text-white bg-[#1a1a1a] hover:bg-[#333] disabled:opacity-30 disabled:bg-[#ccc] disabled:text-[#999]"
                >
                  {state.status === "generating" ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </aside>

          {/* -------------------------------------------------------------- */}
          {/* CENTER PANEL                                                    */}
          {/* -------------------------------------------------------------- */}
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Generated image area */}
            <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
              <GenerationResult
                result={state.result}
                isGenerating={state.status === "generating"}
                error={state.error}
                onRegenerate={handleGenerate}
                showActions={false}
                className="w-full h-full"
                imageClassName="max-h-full"
                logoOverlay={logoOverlayConfig}
                placeholder={
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-[#f0f0f0]">
                      <ImageIcon className="w-8 h-8 text-[#bbb]" />
                    </div>
                    <div className="text-center space-y-1.5">
                      <p className="text-sm font-medium text-[#999]">
                        Your generated image will appear here
                      </p>
                      <p className="text-xs text-[#bbb]">
                        Upload a product image, choose a style, then hit{" "}
                        <kbd className="font-[family-name:var(--font-jetbrains)] text-[10px] px-1.5 py-0.5 rounded bg-[#f0f0f0] border border-[#e0e0e0] text-[#999]">
                          Ctrl+G
                        </kbd>
                      </p>
                    </div>
                  </div>
                }
              />
            </div>

            {/* Prompt + actions bar */}
            <div className="shrink-0 border-t border-[#e5e5e5] p-4 bg-white">
              <PromptEditor
                value={state.prompt}
                onChange={setPrompt}
                styleName={state.styleReference?.name}
                categoryName={categoryName}
                rows={3}
                textareaClassName="bg-[#fafafa] border-[#e0e0e0] text-[#1a1a1a] placeholder:text-[#bbb] focus-visible:ring-black/10 resize-none"
              />

              {state.result && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#e5e5e5]">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="h-8 gap-1.5 text-xs border-[#e0e0e0] text-[#666] hover:text-[#1a1a1a] hover:bg-black/5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleToggleFavoriteResult}
                    className="h-8 gap-1.5 text-xs border-[#e0e0e0] text-[#666] hover:text-[#1a1a1a] hover:bg-black/5"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    Favorite
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerate}
                    disabled={!canGenerate}
                    className="h-8 gap-1.5 text-xs ml-auto text-[#999] hover:text-[#1a1a1a]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </Button>
                </div>
              )}
            </div>
          </main>

          {/* -------------------------------------------------------------- */}
          {/* RIGHT PANEL — 300px                                             */}
          {/* -------------------------------------------------------------- */}
          <aside className="w-[300px] shrink-0 border-l border-[#e5e5e5] flex flex-col bg-white">
            <div className="px-4 py-3 border-b border-[#e5e5e5] shrink-0">
              <SectionLabel className="mb-0">History</SectionLabel>
            </div>

            <Tabs defaultValue="all" className="flex-1 flex flex-col min-h-0">
              <TabsList className="mx-4 mt-3 mb-1 shrink-0 h-8 bg-[#f5f5f5]">
                <TabsTrigger
                  value="all"
                  className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#1a1a1a] data-[state=active]:shadow-sm text-[#999]"
                >
                  All
                  {history.length > 0 && (
                    <span className="ml-1.5 text-[10px] opacity-50">
                      {history.length}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="favorites"
                  className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#1a1a1a] data-[state=active]:shadow-sm text-[#999]"
                >
                  Favorites
                  {favorites.length > 0 && (
                    <span className="ml-1.5 text-[10px] opacity-50">
                      {favorites.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="flex-1 min-h-0">
                <ScrollArea className="h-full">
                  <div className="p-4">
                    <GenerationHistory
                      history={history}
                      onSelect={handleHistorySelect}
                      onDelete={removeEntry}
                      onToggleFavorite={toggleFavorite}
                      columns={3}
                      layout="grid"
                      itemClassName="rounded-md ring-1 ring-[#e5e5e5]"
                    />
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="favorites" className="flex-1 min-h-0">
                <ScrollArea className="h-full">
                  <div className="p-4">
                    <GenerationHistory
                      history={favorites}
                      onSelect={handleHistorySelect}
                      onDelete={removeEntry}
                      onToggleFavorite={toggleFavorite}
                      columns={3}
                      layout="grid"
                      itemClassName="rounded-md ring-1 ring-[#e5e5e5]"
                    />
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </aside>
        </div>

        {/* ================================================================ */}
        {/* STATUS BAR                                                       */}
        {/* ================================================================ */}
        <footer className="h-8 shrink-0 flex items-center px-4 border-t border-[#e5e5e5] font-[family-name:var(--font-jetbrains)] text-[11px] text-[#aaa] gap-4 bg-[#fafafa]">
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: statusColor }}
            />
            <span>{statusText}</span>
          </div>

          <BarSeparator />

          {currentModel && (
            <>
              <span className="truncate max-w-[200px]">
                {currentModel.name}
              </span>
              <BarSeparator />
            </>
          )}

          <span>
            {history.length} generation{history.length !== 1 ? "s" : ""}
          </span>

          <div className="ml-auto flex items-center gap-3 text-[10px]">
            <span className="opacity-40">
              Ctrl+G generate &middot; Ctrl+U upload &middot; Esc reset
            </span>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}

/* -------------------------------------------------------------------------- */
/* Local helper components                                                    */
/* -------------------------------------------------------------------------- */

function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`font-[family-name:var(--font-syne)] text-[10px] font-bold uppercase tracking-widest text-[#aaa] mb-2.5 ${className || ""}`}
    >
      {children}
    </h3>
  );
}

function BarSeparator() {
  return <span className="w-px h-3 shrink-0 bg-[#e0e0e0]" />;
}
