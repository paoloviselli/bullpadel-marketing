"use client";

import { useEffect, useCallback, useRef, useMemo, useState } from "react";
import { useGeneration } from "@/hooks/use-generation";
import { useModels } from "@/hooks/use-models";
import { useGenerationHistory } from "@/hooks/use-generation-history";
import { estimateCost } from "@/lib/openrouter";
import { ImageUploader } from "@/components/shared/image-uploader";
import { StyleReferenceSelector } from "@/components/shared/style-reference-selector";
import { FormatPicker } from "@/components/shared/format-picker";
import { ModelSelector } from "@/components/shared/model-selector";
import { PromptEditor } from "@/components/shared/prompt-editor";
import { GenerationResult } from "@/components/shared/generation-result";
import { GenerationHistory } from "@/components/shared/generation-history";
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
  Save,
  RefreshCw,
  ImageIcon,
  Command,
} from "lucide-react";
import type { HistoryEntry } from "@/types/history";

export default function V1Page() {
  const {
    state,
    setProductImage,
    setStyle,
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
        productImagePreview: state.result.productImagePreview || null,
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

  const handleDownload = useCallback(() => {
    if (!state.result?.imageUrl) return;
    const link = document.createElement("a");
    link.href = state.result.imageUrl;
    link.download = `mrh-sport-${state.result.format.id}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [state.result]);

  const handleSave = useCallback(() => {}, []);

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

  const costEstimate = useMemo(() => {
    if (!currentModel) return "--";
    return estimateCost(currentModel);
  }, [currentModel]);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="h-screen flex flex-col overflow-hidden">
        {/* ================================================================ */}
        {/* HEADER                                                           */}
        {/* ================================================================ */}
        <header
          className="h-14 shrink-0 flex items-center justify-between px-4 border-b"
          style={{
            backgroundColor: "#ffffff",
            borderColor: "#e5e5e5",
          }}
        >
          {/* Left: Logo */}
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mrh-sport.png"
              alt="MRH Sport"
              className="h-7 w-auto"
            />
            <div
              className="w-px h-5"
              style={{ backgroundColor: "#e5e5e5" }}
            />
            <span className="text-[12px] font-medium text-[#737373] font-[family-name:var(--font-inter)]">
              AI Asset Generator
            </span>
          </div>

          {/* Center: Model info */}
          <div className="hidden md:flex items-center gap-2">
            {currentModel && (
              <>
                <span className="text-[11px] font-[family-name:var(--font-jetbrains)] text-[#a3a3a3]">
                  {currentModel.name}
                </span>
                <span className="w-1 h-1 rounded-full bg-[#d4d4d4]" />
                <span className="text-[11px] font-[family-name:var(--font-jetbrains)] text-[#a3a3a3]">
                  {costEstimate}
                </span>
              </>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-[#a3a3a3] hover:text-[#1a1a1a] hover:bg-black/5"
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
              className="h-8 gap-2 text-xs font-medium text-white bg-[#1a1a1a] hover:bg-[#333] disabled:opacity-30 disabled:bg-[#d4d4d4]"
            >
              <Zap className="w-3.5 h-3.5" />
              Generate
              <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-[family-name:var(--font-jetbrains)] px-1 py-0.5 rounded bg-white/15 opacity-60">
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
                    <span className="text-sm text-[#737373]">{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((key) => (
                        <kbd
                          key={key}
                          className="text-[11px] font-[family-name:var(--font-jetbrains)] px-2 py-1 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-[#525252]"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10px] text-[#a3a3a3]">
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
          <aside
            className="w-[280px] shrink-0 border-r flex flex-col bg-white"
            style={{ borderColor: "#e5e5e5" }}
          >
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-5">
                {/* Product Image */}
                <section>
                  <SectionLabel>Product Image</SectionLabel>
                  <ImageUploader
                    value={state.productImage}
                    onChange={setProductImage}
                    compact
                    dropzoneClassName="border-[#e5e5e5] hover:border-[#1a1a1a]/30 bg-[#fafafa]"
                    previewClassName="h-[140px] rounded-lg overflow-hidden bg-[#fafafa]"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          const base64 = reader.result as string;
                          const preview = URL.createObjectURL(file);
                          setProductImage({
                            base64,
                            preview,
                            name: file.name,
                            size: file.size,
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </section>

                {/* Style Reference */}
                <section>
                  <SectionLabel>Style Reference</SectionLabel>
                  <StyleReferenceSelector
                    selected={state.styleReference}
                    onSelect={setStyle}
                    columns={2}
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

                {/* Generate button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className="w-full h-10 gap-2 font-medium text-white bg-[#1a1a1a] hover:bg-[#333] disabled:opacity-30 disabled:bg-[#d4d4d4]"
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
            </ScrollArea>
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
                placeholder={
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-[#f5f5f5]">
                      <ImageIcon className="w-8 h-8 text-[#a3a3a3]" />
                    </div>
                    <div className="text-center space-y-1.5">
                      <p className="text-sm font-medium text-[#737373]">
                        Your generated image will appear here
                      </p>
                      <p className="text-xs text-[#a3a3a3]">
                        Configure your settings, write a prompt, then hit{" "}
                        <kbd className="font-[family-name:var(--font-jetbrains)] text-[10px] px-1.5 py-0.5 rounded bg-[#f5f5f5] border border-[#e5e5e5] text-[#525252]">
                          Ctrl+G
                        </kbd>
                      </p>
                    </div>
                  </div>
                }
              />
            </div>

            {/* Prompt + actions bar */}
            <div
              className="shrink-0 border-t p-4 bg-white"
              style={{ borderColor: "#e5e5e5" }}
            >
              <PromptEditor
                value={state.prompt}
                onChange={setPrompt}
                productDescription={state.productImage?.name}
                styleName={state.styleReference?.name}
                formatName={state.format?.name}
                rows={3}
                textareaClassName="bg-[#fafafa] border-[#e5e5e5] text-[#1a1a1a] placeholder:text-[#a3a3a3] focus-visible:ring-[#1a1a1a]/20 resize-none"
              />

              {state.result && (
                <div
                  className="flex items-center gap-2 mt-3 pt-3 border-t"
                  style={{ borderColor: "#e5e5e5" }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSave}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerate}
                    disabled={!canGenerate}
                    className="h-8 gap-1.5 text-xs ml-auto text-[#737373] hover:text-[#1a1a1a]"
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
          <aside
            className="w-[300px] shrink-0 border-l flex flex-col bg-white"
            style={{ borderColor: "#e5e5e5" }}
          >
            <div
              className="px-4 py-3 border-b shrink-0"
              style={{ borderColor: "#e5e5e5" }}
            >
              <SectionLabel className="mb-0">History</SectionLabel>
            </div>

            <Tabs defaultValue="all" className="flex-1 flex flex-col min-h-0">
              <TabsList className="mx-4 mt-3 mb-1 shrink-0 h-8 bg-[#f5f5f5]">
                <TabsTrigger
                  value="all"
                  className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#1a1a1a] data-[state=active]:shadow-sm text-[#737373]"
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
                  className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#1a1a1a] data-[state=active]:shadow-sm text-[#737373]"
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
        <footer
          className="h-8 shrink-0 flex items-center px-4 border-t font-[family-name:var(--font-jetbrains)] text-[11px] text-[#a3a3a3] gap-4 bg-white"
          style={{ borderColor: "#e5e5e5" }}
        >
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
              <span>{costEstimate}</span>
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
      className={`font-[family-name:var(--font-syne)] text-[10px] font-bold uppercase tracking-widest text-[#a3a3a3] mb-2.5 ${className || ""}`}
    >
      {children}
    </h3>
  );
}

function BarSeparator() {
  return <span className="w-px h-3 shrink-0 bg-[#e5e5e5]" />;
}
