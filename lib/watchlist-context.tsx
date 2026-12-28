"use client";

import React, { createContext, useContext, useCallback, useSyncExternalStore } from "react";

interface WatchlistContextValue {
  watchlist: string[];
  toggleWatchlist: (slug: string) => void;
  isInWatchlist: (slug: string) => boolean;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

const STORAGE_KEY = "anineko_watchlist_v1";
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: string[] = [];
const EMPTY: string[] = [];

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY;
    return cachedParsed;
  } catch {
    return EMPTY;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const watchlist = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleWatchlist = useCallback((slug: string) => {
    const current = getSnapshot();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug];
    try {
      const raw = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, raw);
      cachedRaw = raw;
      cachedParsed = next;
    } catch {
      // Ignore storage errors
    }
    listeners.forEach((listener) => listener());
  }, []);

  const isInWatchlist = useCallback(
    (slug: string) => watchlist.includes(slug),
    [watchlist]
  );

  return (
    <WatchlistContext.Provider value={{ watchlist, toggleWatchlist, isInWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within a WatchlistProvider");
  }
  return context;
}
