"use client";

import { Check } from "lucide-react";
import type { PlatformId } from "@/types/content";
import { PLATFORMS } from "@/utils/constants";

interface PlatformSelectorProps {
  selected: PlatformId[];
  onChange: (next: PlatformId[]) => void;
  disabled?: boolean;
  error?: string | null;
}

export function PlatformSelector({
  selected,
  onChange,
  disabled = false,
  error = null,
}: PlatformSelectorProps) {
  const allSelected = selected.length === PLATFORMS.length;

  function togglePlatform(platformId: PlatformId) {
    if (selected.includes(platformId)) {
      onChange(selected.filter((id) => id !== platformId));
    } else {
      const ordered = PLATFORMS.map((p) => p.id).filter(
        (id) => id === platformId || selected.includes(id)
      );
      onChange(ordered);
    }
  }

  function handleSelectAllToggle() {
    if (allSelected) {
      onChange([]);
    } else {
      onChange(PLATFORMS.map((p) => p.id));
    }
  }

  return (
    <fieldset className="space-y-2.5" disabled={disabled}>
      <div className="flex items-center justify-between gap-2">
        <legend className="text-xs font-medium uppercase tracking-[0.04em] text-muted">
          Platforms
        </legend>
        <button
          type="button"
          onClick={handleSelectAllToggle}
          disabled={disabled}
          className="text-xs font-medium text-muted hover:text-foreground disabled:opacity-50"
        >
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PLATFORMS.map((platform) => {
          const isSelected = selected.includes(platform.id);
          return (
            <button
              key={platform.id}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              onClick={() => togglePlatform(platform.id)}
              disabled={disabled}
              className={`group flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "border-accent-border bg-accent-soft"
                  : "border-border bg-background hover:bg-surface"
              } ${platform.id === "newsletter" ? "sm:col-span-2" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                  isSelected
                    ? "border-accent bg-accent text-white"
                    : "border-border-strong bg-background group-hover:border-muted"
                }`}
              >
                {isSelected && <Check className="h-3 w-3" strokeWidth={2.5} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-medium ${
                      isSelected ? "text-accent" : "text-foreground"
                    }`}
                  >
                    {platform.label}
                  </span>
                  {platform.limitNote && (
                    <span className="text-[11px] text-muted">{platform.limitNote}</span>
                  )}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">
                  {platform.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}
    </fieldset>
  );
}
