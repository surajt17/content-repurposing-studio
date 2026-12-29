"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, RefreshCw } from "lucide-react";
import type { GeneratedItem } from "@/types/content";
import { PLATFORM_MAP } from "@/utils/constants";
import { formatNumber, getTwitterPostCharSummary } from "@/utils/text";

interface ResultItemProps {
  item: GeneratedItem;
  isRegenerating: boolean;
  disableActions: boolean;
  onContentChange: (content: string) => void;
  onRegenerate: () => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to hidden textarea below
  }

  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  } catch {
    return false;
  }
}

export function ResultItem({
  item,
  isRegenerating,
  disableActions,
  onContentChange,
  onRegenerate,
}: ResultItemProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const platform = PLATFORM_MAP[item.platform];

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 132)}px`;
  }, [item.content]);

  useEffect(() => {
    if (!copied && !copyError) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
      setCopyError(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [copied, copyError]);

  async function handleCopy() {
    const ok = await copyTextToClipboard(item.content);
    if (ok) {
      setCopied(true);
      setCopyError(false);
    } else {
      setCopyError(true);
      setCopied(false);
    }
  }

  const charSummary =
    item.platform === "twitter"
      ? getTwitterPostCharSummary(item.content)
      : platform.recommendedCharLimit && platform.recommendedCharLimit < 10000
      ? `${formatNumber(item.content.length)} / ${formatNumber(
          platform.recommendedCharLimit
        )} chars`
      : `${formatNumber(item.content.length)} chars`;

  const isOverPlatformLimit =
    item.platform !== "twitter" &&
    Boolean(platform.recommendedCharLimit) &&
    item.content.length > (platform.recommendedCharLimit ?? Infinity);

  return (
    <article className="overflow-hidden rounded-md border border-border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">{platform.label}</h3>
          {item.isSample && (
            <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted">
              Sample preview
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!item.isSample && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={disableActions || isRegenerating}
              className="inline-flex h-7 items-center gap-1.5 rounded border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Regenerate ${platform.label} draft`}
            >
              {isRegenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{isRegenerating ? "Regenerating…" : "Regenerate"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            disabled={isRegenerating || !item.content.trim()}
            className={`inline-flex h-7 items-center gap-1.5 rounded border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-50 ${
              copied
                ? "border-success/30 bg-success-soft text-success"
                : copyError
                ? "border-danger-border bg-danger-soft text-danger"
                : "border-border bg-background text-foreground hover:bg-surface-hover"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Copied</span>
              </>
            ) : copyError ? (
              <span>Copy failed</span>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative">
        <textarea
          ref={textareaRef}
          value={item.content}
          onChange={(e) => onContentChange(e.target.value)}
          disabled={isRegenerating}
          aria-label={`Editable ${platform.label} output`}
          className={`block w-full resize-none bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-foreground focus:outline-none disabled:opacity-45 ${
            item.isSample ? "text-foreground/90" : ""
          }`}
          spellCheck
        />
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/70 px-4 py-2 text-xs text-muted">
        <span>Editable</span>
        <span className={`tabular-nums ${isOverPlatformLimit ? "text-danger font-medium" : ""}`}>
          {charSummary}
        </span>
      </div>
    </article>
  );
}
