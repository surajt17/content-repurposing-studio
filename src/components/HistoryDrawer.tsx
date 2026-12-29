"use client";

import { useCallback, useEffect, useState } from "react";
import { History, Trash2, X } from "lucide-react";
import type { HistoryEntry } from "@/types/content";
import { PLATFORM_MAP, TONE_MAP } from "@/utils/constants";
import { formatRelativeDate, getExcerpt } from "@/utils/text";

interface HistoryDrawerProps {
  open: boolean;
  history: HistoryEntry[];
  activeHistoryId: string | null;
  onClose: () => void;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  history,
  activeHistoryId,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClose = useCallback(() => {
    setConfirmClear(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") handleClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Content history"
    >
      <div
        className="fixed inset-0 bg-foreground/20 transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-background">
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-foreground">History</h2>
            {history.length > 0 && (
              <span className="text-xs text-muted tabular-nums">
                ({history.length})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close history"
            className="rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {history.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                No saved generations yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Completed generations are saved automatically in this browser so you
                can reopen or edit them anytime.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {history.map((entry) => {
                const isActive = entry.id === activeHistoryId;
                return (
                  <li
                    key={entry.id}
                    className={`rounded-md border p-3.5 transition-colors ${
                      isActive
                        ? "border-accent-border bg-accent-soft/60"
                        : "border-border bg-background hover:bg-surface/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(entry);
                          handleClose();
                        }}
                        className="min-w-0 flex-1 text-left focus-visible:outline-none"
                      >
                        <p className="text-sm leading-snug text-foreground">
                          {getExcerpt(entry.sourceText)}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        aria-label="Delete history item"
                        className="shrink-0 rounded p-1 text-muted hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                      <span>{formatRelativeDate(entry.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{TONE_MAP[entry.tone]?.label ?? entry.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {entry.platforms
                          .map((id) => PLATFORM_MAP[id]?.shortLabel ?? id)
                          .join(", ")}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(entry);
                          handleClose();
                        }}
                        className="text-xs font-medium text-accent hover:text-accent-hover"
                      >
                        {isActive ? "Currently open" : "Reopen drafts"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {history.length > 0 && (
          <div className="border-t border-border bg-surface px-5 py-3">
            {confirmClear ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-foreground">
                  Clear all {history.length} saved{" "}
                  {history.length === 1 ? "item" : "items"}?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-surface-hover"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="rounded border border-danger bg-danger px-2.5 py-1 text-xs font-medium text-white hover:opacity-90"
                  >
                    Clear all
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted">
                  Stored locally in this browser.
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-xs font-medium text-danger hover:underline underline-offset-2"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
