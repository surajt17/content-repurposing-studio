"use client";

import { History, Settings } from "lucide-react";
import type { StatusResponsePayload } from "@/types/content";
import { APP_NAME } from "@/utils/constants";

interface HeaderProps {
  historyCount: number;
  status: StatusResponsePayload | null;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function Header({
  historyCount,
  status,
  onOpenHistory,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 rounded-sm"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-foreground"
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2.5 8H6.5M6.5 8L11 3.5H13.5M6.5 8H13.5M6.5 8L11 12.5H13.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="truncate text-sm font-semibold tracking-[-0.01em]">
            {APP_NAME}
          </span>
        </a>

        <nav className="flex shrink-0 items-center gap-1.5" aria-label="Workspace actions">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-transparent px-2.5 text-sm font-medium text-muted transition-colors hover:border-border hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <History className="h-4 w-4" strokeWidth={1.75} />
            <span>History</span>
            {historyCount > 0 && (
              <span className="ml-0.5 rounded bg-surface px-1.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums border border-border">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-transparent px-2.5 text-sm font-medium text-muted transition-colors hover:border-border hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            aria-label="Settings and AI setup"
          >
            <Settings className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Settings</span>
            {status && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  status.configured ? "bg-success" : "bg-border-strong"
                }`}
                title={
                  status.configured
                    ? `${status.provider} connected`
                    : "API setup needed"
                }
              />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
