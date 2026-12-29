"use client";

import type { ToneId } from "@/types/content";
import { TONES, TONE_MAP } from "@/utils/constants";

interface ToneSelectorProps {
  value: ToneId;
  onChange: (tone: ToneId) => void;
  disabled?: boolean;
}

export function ToneSelector({ value, onChange, disabled = false }: ToneSelectorProps) {
  const activeTone = TONE_MAP[value];

  return (
    <fieldset className="space-y-2.5" disabled={disabled}>
      <legend className="text-xs font-medium uppercase tracking-[0.04em] text-muted">
        Tone
      </legend>

      <div
        role="radiogroup"
        aria-label="Writing tone"
        className="flex flex-wrap gap-1.5"
      >
        {TONES.map((tone) => {
          const isSelected = tone.id === value;
          return (
            <button
              key={tone.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(tone.id)}
              disabled={disabled}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "border-accent-border bg-accent-soft text-accent"
                  : "border-border bg-background text-foreground hover:bg-surface"
              }`}
            >
              {tone.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted">{activeTone.description}</p>
    </fieldset>
  );
}
