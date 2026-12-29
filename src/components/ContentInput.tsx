"use client";

import { FileText, X } from "lucide-react";
import { MAX_SOURCE_CHARS, SAMPLE_SOURCE_TEXT } from "@/utils/constants";
import { countCharacters, countWords, formatNumber } from "@/utils/text";

interface ContentInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string | null;
}

export function ContentInput({
  value,
  onChange,
  disabled = false,
  error = null,
}: ContentInputProps) {
  const words = countWords(value);
  const chars = countCharacters(value);
  const isOverLimit = chars > MAX_SOURCE_CHARS;
  const isNearLimit = !isOverLimit && chars >= MAX_SOURCE_CHARS * 0.9;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="source-content"
          className="text-xs font-medium uppercase tracking-[0.04em] text-muted"
        >
          Source content
        </label>
        <div className="flex items-center gap-3">
          {!value.trim() ? (
            <button
              type="button"
              onClick={() => onChange(SAMPLE_SOURCE_TEXT)}
              disabled={disabled}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
              Try sample text
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={disabled}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-foreground disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              Clear text
            </button>
          )}
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-md border bg-background transition-colors focus-within:border-accent ${
          isOverLimit || error
            ? "border-danger-border focus-within:border-danger"
            : "border-border"
        }`}
      >
        <textarea
          id="source-content"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={11}
          placeholder="Paste your blog post, article, newsletter, or rough notes here..."
          className="block w-full resize-y bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-foreground placeholder:text-muted/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 min-h-[240px]"
          aria-invalid={isOverLimit || Boolean(error)}
          aria-describedby="source-content-meta"
        />

        <div
          id="source-content-meta"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-2 text-xs text-muted"
        >
          <span className="tabular-nums">
            {formatNumber(words)} {words === 1 ? "word" : "words"}
          </span>
          <span
            className={`tabular-nums ${
              isOverLimit
                ? "font-medium text-danger"
                : isNearLimit
                ? "text-foreground"
                : ""
            }`}
          >
            {formatNumber(chars)} / {formatNumber(MAX_SOURCE_CHARS)} characters
          </span>
        </div>
      </div>

      {isOverLimit && (
        <p className="text-xs text-danger">
          Your text is {formatNumber(chars - MAX_SOURCE_CHARS)} characters over the{" "}
          {formatNumber(MAX_SOURCE_CHARS)}-character limit. Trim a section before generating.
        </p>
      )}
      {!isOverLimit && error && <p className="text-xs text-danger">{error}</p>}
      {!value.trim() && !error && (
        <p className="text-xs text-muted">
          Tip: Works best with blog posts, newsletters, essays, website copy, or structured notes.
        </p>
      )}
    </div>
  );
}
