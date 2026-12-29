"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, RotateCcw, Sparkles } from "lucide-react";
import { ContentInput } from "@/components/ContentInput";
import { Header } from "@/components/Header";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { PlatformSelector } from "@/components/PlatformSelector";
import { ResultsArea } from "@/components/ResultsArea";
import { SettingsModal } from "@/components/SettingsModal";
import { ToneSelector } from "@/components/ToneSelector";
import { useContentHistory } from "@/hooks/useContentHistory";
import {
  ApiClientError,
  fetchServiceStatus,
  generateContent,
} from "@/services/apiClient";
import type {
  GeneratedItem,
  HistoryEntry,
  PlatformId,
  StatusResponsePayload,
  ToneId,
} from "@/types/content";
import {
  APP_TAGLINE,
  DEFAULT_PLATFORMS,
  DEFAULT_TONE,
  MAX_INSTRUCTIONS_CHARS,
  MAX_SOURCE_CHARS,
  MIN_SOURCE_CHARS,
  PLATFORM_MAP,
  SAMPLE_PREVIEW_RESULTS,
  SAMPLE_SOURCE_TEXT,
  TONE_MAP,
} from "@/utils/constants";

export function StudioWorkspace() {
  const [sourceText, setSourceText] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] =
    useState<PlatformId[]>(DEFAULT_PLATFORMS);
  const [tone, setTone] = useState<ToneId>(DEFAULT_TONE);
  const [instructions, setInstructions] = useState("");

  const [results, setResults] = useState<GeneratedItem[]>([]);
  const [isSampleMode, setIsSampleMode] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [metaLabel, setMetaLabel] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingPlatform, setRegeneratingPlatform] =
    useState<PlatformId | null>(null);

  const [inputError, setInputError] = useState<string | null>(null);
  const [platformError, setPlatformError] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generationErrorCode, setGenerationErrorCode] = useState<string | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [status, setStatus] = useState<StatusResponsePayload | null>(null);

  const {
    history,
    addEntry,
    updateEntryResults,
    deleteEntry,
    clearHistory,
  } = useContentHistory();

  const refreshStatus = useCallback(async () => {
    const nextStatus = await fetchServiceStatus();
    setStatus(nextStatus);
  }, []);

  useEffect(() => {
    let active = true;
    fetchServiceStatus().then((nextStatus) => {
      if (active) setStatus(nextStatus);
    });
    return () => {
      active = false;
    };
  }, []);

  function validateForm(): boolean {
    let valid = true;
    const trimmed = sourceText.trim();

    if (!trimmed) {
      setInputError("Please paste some content before generating.");
      valid = false;
    } else if (trimmed.length < MIN_SOURCE_CHARS) {
      setInputError(
        `Please enter at least ${MIN_SOURCE_CHARS} characters so there is enough context to repurpose.`
      );
      valid = false;
    } else if (trimmed.length > MAX_SOURCE_CHARS) {
      setInputError(
        `Please shorten your content to ${MAX_SOURCE_CHARS.toLocaleString("en-US")} characters or fewer.`
      );
      valid = false;
    } else {
      setInputError(null);
    }

    if (selectedPlatforms.length === 0) {
      setPlatformError("Select at least one platform.");
      valid = false;
    } else {
      setPlatformError(null);
    }

    return valid;
  }

  async function handleGenerate() {
    if (isGenerating || regeneratingPlatform !== null) return;
    setGenerationError(null);
    setGenerationErrorCode(null);

    if (!validateForm()) return;

    setIsGenerating(true);
    setIsSampleMode(false);

    try {
      const response = await generateContent({
        sourceText: sourceText.trim(),
        platforms: selectedPlatforms,
        tone,
        instructions: instructions.trim(),
      });

      const now = new Date().toISOString();
      const generatedItems: GeneratedItem[] = response.results.map((item) => ({
        platform: item.platform,
        content: item.content,
        generatedAt: now,
        isSample: false,
      }));

      setResults(generatedItems);
      setMetaLabel(
        `${TONE_MAP[tone].label} tone · ${generatedItems.length} ${
          generatedItems.length === 1 ? "platform" : "platforms"
        } · ${response.provider}`
      );

      const newId = addEntry({
        sourceText: sourceText.trim(),
        platforms: selectedPlatforms,
        tone,
        instructions: instructions.trim(),
        results: generatedItems,
        provider: response.provider,
        model: response.model,
      });
      setActiveHistoryId(newId);

      // Scroll results into view on smaller screens after generation finishes
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        window.setTimeout(() => {
          document
            .getElementById("results-area")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        setGenerationError(error.message);
        setGenerationErrorCode(error.code ?? null);
      } else {
        setGenerationError(
          "Could not generate content right now. Please try again."
        );
        setGenerationErrorCode(null);
      }
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleRegenerateOne(platformId: PlatformId) {
    if (isGenerating || regeneratingPlatform !== null || isSampleMode) return;
    setGenerationError(null);
    setGenerationErrorCode(null);

    if (!validateForm()) return;

    setRegeneratingPlatform(platformId);

    try {
      const response = await generateContent({
        sourceText: sourceText.trim(),
        platforms: [platformId],
        tone,
        instructions: instructions.trim(),
      });

      const updatedItem = response.results.find(
        (item) => item.platform === platformId
      );
      if (!updatedItem) {
        throw new ApiClientError(
          `Could not regenerate ${PLATFORM_MAP[platformId].label}. Please try again.`,
          502
        );
      }

      const now = new Date().toISOString();
      setResults((prev) => {
        const next = prev.map((item) =>
          item.platform === platformId
            ? {
                ...item,
                content: updatedItem.content,
                generatedAt: now,
                isSample: false,
              }
            : item
        );
        if (activeHistoryId) {
          updateEntryResults(activeHistoryId, next);
        }
        return next;
      });
    } catch (error) {
      if (error instanceof ApiClientError) {
        setGenerationError(error.message);
        setGenerationErrorCode(error.code ?? null);
      } else {
        setGenerationError(
          `Could not regenerate ${PLATFORM_MAP[platformId].label}. Please try again.`
        );
      }
    } finally {
      setRegeneratingPlatform(null);
    }
  }

  function handleEditResult(platformId: PlatformId, content: string) {
    setResults((prev) => {
      const next = prev.map((item) =>
        item.platform === platformId ? { ...item, content } : item
      );
      if (activeHistoryId && !isSampleMode) {
        updateEntryResults(activeHistoryId, next);
      }
      return next;
    });
  }

  function handleShowSamplePreview() {
    const platformsToShow =
      selectedPlatforms.length > 0 ? selectedPlatforms : DEFAULT_PLATFORMS;
    const now = new Date().toISOString();

    if (!sourceText.trim()) {
      setSourceText(SAMPLE_SOURCE_TEXT);
    }
    setGenerationError(null);
    setGenerationErrorCode(null);
    setInputError(null);
    setPlatformError(null);
    setActiveHistoryId(null);
    setIsSampleMode(true);
    setMetaLabel("Sample layout preview · Not AI-generated");
    setResults(
      platformsToShow.map((platform) => ({
        platform,
        content: SAMPLE_PREVIEW_RESULTS[platform],
        generatedAt: now,
        isSample: true,
      }))
    );
  }

  function handleClearSamplePreview() {
    setResults([]);
    setIsSampleMode(false);
    setMetaLabel(null);
  }

  function handleResetWorkspace() {
    setSourceText("");
    setSelectedPlatforms(DEFAULT_PLATFORMS);
    setTone(DEFAULT_TONE);
    setInstructions("");
    setResults([]);
    setIsSampleMode(false);
    setActiveHistoryId(null);
    setMetaLabel(null);
    setInputError(null);
    setPlatformError(null);
    setGenerationError(null);
    setGenerationErrorCode(null);
  }

  function handleOpenHistoryEntry(entry: HistoryEntry) {
    setSourceText(entry.sourceText);
    setSelectedPlatforms(entry.platforms);
    setTone(entry.tone);
    setInstructions(entry.instructions);
    setResults(entry.results);
    setIsSampleMode(false);
    setActiveHistoryId(entry.id);
    setInputError(null);
    setPlatformError(null);
    setGenerationError(null);
    setGenerationErrorCode(null);
    setMetaLabel(
      `${TONE_MAP[entry.tone]?.label ?? entry.tone} tone · ${
        entry.results.length
      } ${entry.results.length === 1 ? "platform" : "platforms"} · Saved draft`
    );
  }

  function handleDeleteHistoryEntry(entryId: string) {
    deleteEntry(entryId);
    if (activeHistoryId === entryId) {
      setActiveHistoryId(null);
    }
  }

  function handleClearAllHistory() {
    clearHistory();
    setActiveHistoryId(null);
  }

  const isBusy = isGenerating || regeneratingPlatform !== null;

  return (
    <div id="top" className="flex min-h-screen flex-col bg-background">
      <Header
        historyCount={history.length}
        status={status}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => {
          void refreshStatus();
          setSettingsOpen(true);
        }}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8 border-b border-border pb-6">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[26px]">
            Repurpose your content.
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-muted">
            Turn one piece of content into platform-ready posts in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          {/* Left column: Input & controls */}
          <section aria-label="Content input and options" className="space-y-6">
            <ContentInput
              value={sourceText}
              onChange={(next) => {
                setSourceText(next);
                if (inputError) setInputError(null);
              }}
              disabled={isBusy}
              error={inputError}
            />

            <PlatformSelector
              selected={selectedPlatforms}
              onChange={(next) => {
                setSelectedPlatforms(next);
                if (platformError && next.length > 0) setPlatformError(null);
              }}
              disabled={isBusy}
              error={platformError}
            />

            <ToneSelector value={tone} onChange={setTone} disabled={isBusy} />

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="additional-instructions"
                  className="text-xs font-medium uppercase tracking-[0.04em] text-muted"
                >
                  Additional instructions (optional)
                </label>
                {instructions.length > 0 && (
                  <span className="text-xs text-muted tabular-nums">
                    {instructions.length}/{MAX_INSTRUCTIONS_CHARS}
                  </span>
                )}
              </div>
              <textarea
                id="additional-instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                maxLength={MAX_INSTRUCTIONS_CHARS}
                disabled={isBusy}
                rows={2}
                placeholder="Example: Make it sound more personal, use short paragraphs, avoid emojis, or target startup founders."
                className="block w-full resize-none rounded-md border border-border bg-background px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted/70 transition-colors focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={isBusy}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                      <span>Generating…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                      <span>Generate Content</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetWorkspace}
                  disabled={isBusy}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-4 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Reset</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-muted">
                Your text is sent to Google Gemini only when you click Generate.
              </p>
            </div>
          </section>

          {/* Right column: Generated content */}
          <div className="lg:border-l lg:border-border lg:pl-10">
            <ResultsArea
              results={results}
              isGenerating={isGenerating}
              regeneratingPlatform={regeneratingPlatform}
              error={generationError}
              errorCode={generationErrorCode}
              isSampleMode={isSampleMode}
              metaLabel={metaLabel}
              onDismissError={() => {
                setGenerationError(null);
                setGenerationErrorCode(null);
              }}
              onOpenSettings={() => {
                void refreshStatus();
                setSettingsOpen(true);
              }}
              onShowSamplePreview={handleShowSamplePreview}
              onClearSamplePreview={handleClearSamplePreview}
              onEditResult={handleEditResult}
              onRegenerateOne={(platformId) =>
                void handleRegenerateOne(platformId)
              }
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted sm:px-6 lg:px-8">
          <span>{APP_TAGLINE}</span>
          <span>Saved history stays in your browser</span>
        </div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        history={history}
        activeHistoryId={activeHistoryId}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleOpenHistoryEntry}
        onDelete={handleDeleteHistoryEntry}
        onClearAll={handleClearAllHistory}
      />

      <SettingsModal
        open={settingsOpen}
        status={status}
        onRefreshStatus={() => void refreshStatus()}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
