"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import type { StatusResponsePayload } from "@/types/content";

interface SettingsModalProps {
  open: boolean;
  status: StatusResponsePayload | null;
  onRefreshStatus: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  status,
  onRefreshStatus,
  onClose,
}: SettingsModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Settings and AI connection"
    >
      <div
        className="fixed inset-0 bg-foreground/20"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-lg border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">
            Settings & AI Setup
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 text-sm">
          <div
            className={`flex items-start gap-2.5 rounded-md border px-3.5 py-3 ${
              status?.configured
                ? "border-success/25 bg-success-soft text-success"
                : "border-border bg-surface text-foreground"
            }`}
          >
            {status?.configured ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
            )}
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="font-medium">
                {status?.configured
                  ? `${status.provider} is connected`
                  : "AI API key not configured yet"}
              </p>
              <p
                className={`text-xs leading-relaxed ${
                  status?.configured ? "text-success/90" : "text-muted"
                }`}
              >
                {status?.message ??
                  "Add GEMINI_API_KEY to a local .env.local file to enable live AI generation."}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-md border border-border bg-surface/60 px-3.5 py-3 text-xs">
            <div>
              <dt className="text-muted">Provider</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {status?.provider ?? "Google Gemini"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Model</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {status?.model ?? "gemini-3.5-flash-lite"}
              </dd>
            </div>
          </dl>

          <div className="space-y-2">
            <h3 className="text-xs font-medium uppercase tracking-[0.04em] text-muted">
              How to connect Gemini (locally)
            </h3>
            <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-muted">
              <li>
                Create a free API key in{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
                >
                  Google AI Studio
                </a>
                .
              </li>
              <li>
                Copy <code className="rounded bg-surface px-1 py-0.5 text-foreground">.env.example</code>{" "}
                to a new file named{" "}
                <code className="rounded bg-surface px-1 py-0.5 text-foreground">.env.local</code>{" "}
                in the project folder.
              </li>
              <li>
                Replace <code className="rounded bg-surface px-1 py-0.5 text-foreground">your_gemini_api_key_here</code>{" "}
                with your key, save the file, and restart the app.
              </li>
            </ol>
          </div>

          <div className="space-y-1 border-t border-border pt-4 text-xs leading-relaxed text-muted">
            <p className="font-medium text-foreground">Privacy & security</p>
            <p>
              Your API key stays on the server and is never sent to the browser. Your
              history stays only in this browser&apos;s local storage. Text you submit is
              sent to Google Gemini only when you click Generate or Regenerate.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface px-5 py-3">
          <button
            type="button"
            onClick={onRefreshStatus}
            className="text-xs font-medium text-accent hover:text-accent-hover"
          >
            Recheck status
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-surface-hover"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
