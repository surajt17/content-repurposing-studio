"use client";

import { AlertCircle, ArrowUpRight, FileText, X } from "lucide-react";
import type { GeneratedItem, PlatformId } from "@/types/content";
import { ResultItem } from "@/components/ResultItem";

interface ResultsAreaProps {
  results: GeneratedItem[];
  isGenerating: boolean;
  regeneratingPlatform: PlatformId | null;
  error: string | null;
  errorCode: string | null;
  isSampleMode: boolean;
  metaLabel: string | null;
  onDismissError: () => void;
  onOpenSettings: () => void;
  onShowSamplePreview: () => void;
  onClearSamplePreview: () => void;
  onEditResult: (platform: PlatformId, content: string) => void;
  onRegenerateOne: (platform: PlatformId) => void;
}

export function ResultsArea({
  results,
  isGenerating,
  regeneratingPlatform,
  error,
  errorCode,
  isSampleMode,
  metaLabel,
  onDismissError,
  onOpenSettings,
  onShowSamplePreview,
  onClearSamplePreview,
  onEditResult,
  onRegenerateOne,
}: ResultsAreaProps) {
  const showSetupLink =
    errorCode === "MISSING_API_KEY" || errorCode === "INVALID_API_KEY";

  return (
    <section
      id="results-area"
      aria-label="Generated content"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.04em] text-muted">
            Generated drafts
          </h2>
          {metaLabel && !isGenerating && (
            <p className="mt-1 text-xs text-muted">{metaLabel}</p>
          )}
        </div>

        {isSampleMode && results.length > 0 && (
          <button
            type="button"
            onClick={onClearSamplePreview}
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            Dismiss preview
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-danger-border bg-danger-soft px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="leading-snug">{error}</p>
            {showSetupLink && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger underline underline-offset-2 hover:opacity-80"
              >
                Open setup instructions
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="shrink-0 rounded p-0.5 text-danger/70 hover:text-danger"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {isSampleMode && results.length > 0 && (
        <div className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-muted">
          <span className="font-medium text-foreground">
            Sample preview — not AI-generated.
          </span>{" "}
          This only demonstrates how your edited drafts will look. Click{" "}
          <span className="font-medium text-foreground">Generate Content</span> to
          create real posts using Gemini.
        </div>
      )}

      {isGenerating ? (
        <div className="space-y-4" aria-live="polite" aria-busy="true">
          <p className="text-sm text-muted">
            Adapting your content for each selected platform…
          </p>
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-md border border-border bg-background"
            >
              <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
                <div className="h-3.5 w-24 animate-pulse rounded bg-border" />
                <div className="h-3.5 w-16 animate-pulse rounded bg-border" />
              </div>
              <div className="space-y-2.5 px-4 py-4">
                <div className="h-3 w-11/12 animate-pulse rounded bg-surface-hover" />
                <div className="h-3 w-full animate-pulse rounded bg-surface-hover" />
                <div className="h-3 w-4/5 animate-pulse rounded bg-surface-hover" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface-hover" />
              </div>
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-4">
          {results.map((item) => (
            <ResultItem
              key={item.platform}
              item={item}
              isRegenerating={regeneratingPlatform === item.platform}
              disableActions={isGenerating || regeneratingPlatform !== null}
              onContentChange={(content) => onEditResult(item.platform, content)}
              onRegenerate={() => onRegenerateOne(item.platform)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
          <FileText
            className="mx-auto h-6 w-6 text-muted/70"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-foreground">
            Your repurposed drafts will appear here
          </p>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
            Paste a piece of content on the left, choose your platforms and tone,
            then click <span className="font-medium text-foreground">Generate Content</span>.
            Every result can be edited, copied, or regenerated individually.
          </p>
          <button
            type="button"
            onClick={onShowSamplePreview}
            className="mt-4 inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            Preview sample layout
          </button>
        </div>
      )}
    </section>
  );
}
