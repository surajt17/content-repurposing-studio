"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { HistoryEntry } from "@/types/content";
import { HISTORY_STORAGE_KEY, MAX_HISTORY_ITEMS } from "@/utils/constants";

const EMPTY_HISTORY: HistoryEntry[] = [];
const HISTORY_EVENT = "crs-history-updated";

let cachedRaw: string | null = null;
let cachedParsed: HistoryEntry[] = EMPTY_HISTORY;

function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return EMPTY_HISTORY;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_HISTORY;
    return parsed.filter(
      (item): item is HistoryEntry =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.sourceText === "string" &&
        Array.isArray(item.platforms) &&
        Array.isArray(item.results)
    );
  } catch {
    return EMPTY_HISTORY;
  }
}

function getHistorySnapshot(): HistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    cachedParsed = parseHistory(raw);
    return cachedParsed;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerSnapshot(): HistoryEntry[] {
  return EMPTY_HISTORY;
}

function subscribeToHistory(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === HISTORY_STORAGE_KEY) {
      cachedRaw = null;
      onChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(HISTORY_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(HISTORY_EVENT, onChange);
  };
}

function writeStoredHistory(items: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    cachedRaw = raw;
    cachedParsed = items;
    window.localStorage.setItem(HISTORY_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function useContentHistory() {
  const history = useSyncExternalStore(
    subscribeToHistory,
    getHistorySnapshot,
    getServerSnapshot
  );

  const addEntry = useCallback((entry: Omit<HistoryEntry, "id" | "createdAt">) => {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const newEntry: HistoryEntry = {
      ...entry,
      id,
      createdAt: new Date().toISOString(),
    };

    const next = [newEntry, ...getHistorySnapshot()].slice(0, MAX_HISTORY_ITEMS);
    writeStoredHistory(next);
    return newEntry.id;
  }, []);

  const updateEntryResults = useCallback(
    (entryId: string, results: HistoryEntry["results"]) => {
      const next = getHistorySnapshot().map((item) =>
        item.id === entryId ? { ...item, results } : item
      );
      writeStoredHistory(next);
    },
    []
  );

  const deleteEntry = useCallback((entryId: string) => {
    const next = getHistorySnapshot().filter((item) => item.id !== entryId);
    writeStoredHistory(next);
  }, []);

  const clearHistory = useCallback(() => {
    writeStoredHistory(EMPTY_HISTORY);
  }, []);

  return {
    history,
    addEntry,
    updateEntryResults,
    deleteEntry,
    clearHistory,
  };
}
