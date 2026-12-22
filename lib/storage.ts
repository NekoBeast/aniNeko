import type { AnimeCard } from "./anime/types";

export interface WatchProgressEntry {
  animeId: string;
  title: string;
  coverUrl: string;
  episode: number;
  episodeTitle?: string | null;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface WatchlistEntry {
  id: string;
  title: string;
  coverUrl: string;
  format?: string | null;
  averageScore?: number | null;
  episodeCount?: number | null;
  addedAt: number;
}

const PROGRESS_KEY = "anineko:progress:v1";
const WATCHLIST_KEY = "anineko:watchlist:v1";
const PREFS_KEY = "anineko:prefs:v1";
export const STORAGE_EVENT = "anineko-storage-updated";

export interface PlayerPrefs {
  preferredTrack: "ssub" | "sub" | "dub";
  autoNext: boolean;
  autoSkipIntro: boolean;
  volume: number;
}

const DEFAULT_PREFS: PlayerPrefs = {
  preferredTrack: "ssub",
  autoNext: true,
  autoSkipIntro: false,
  volume: 1,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
  }
}

export function getWatchProgressList(): WatchProgressEntry[] {
  if (typeof window === "undefined") return [];
  const list = safeParse<WatchProgressEntry[]>(
    localStorage.getItem(PROGRESS_KEY),
    []
  );
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getAnimeProgress(
  animeId: string,
  episode?: number
): WatchProgressEntry | null {
  const list = getWatchProgressList();
  if (episode !== undefined) {
    return (
      list.find((e) => e.animeId === animeId && e.episode === episode) ?? null
    );
  }
  return list.find((e) => e.animeId === animeId) ?? null;
}

export function saveWatchProgress(entry: WatchProgressEntry): void {
  if (typeof window === "undefined") return;
  const list = getWatchProgressList().filter(
    (item) => item.animeId !== entry.animeId
  );
  list.unshift({ ...entry, updatedAt: Date.now() });
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(list.slice(0, 60)));
  notifyChange();
}

export function removeWatchProgress(animeId: string): void {
  if (typeof window === "undefined") return;
  const list = getWatchProgressList().filter(
    (item) => item.animeId !== animeId
  );
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(list));
  notifyChange();
}

export function getWatchlist(): WatchlistEntry[] {
  if (typeof window === "undefined") return [];
  const list = safeParse<WatchlistEntry[]>(
    localStorage.getItem(WATCHLIST_KEY),
    []
  );
  return list.sort((a, b) => b.addedAt - a.addedAt);
}

export function isInWatchlist(animeId: string): boolean {
  return getWatchlist().some((item) => item.id === animeId);
}

export function toggleWatchlist(anime: AnimeCard | WatchlistEntry): boolean {
  if (typeof window === "undefined") return false;
  const current = getWatchlist();
  const exists = current.some((item) => item.id === anime.id);
  if (exists) {
    const next = current.filter((item) => item.id !== anime.id);
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
    notifyChange();
    return false;
  }
  const entry: WatchlistEntry = {
    id: anime.id,
    title: "displayTitle" in anime ? anime.displayTitle : anime.title,
    coverUrl: anime.coverUrl,
    format: anime.format ?? null,
    averageScore: anime.averageScore ?? null,
    episodeCount: anime.episodeCount ?? null,
    addedAt: Date.now(),
  };
  localStorage.setItem(
    WATCHLIST_KEY,
    JSON.stringify([entry, ...current].slice(0, 200))
  );
  notifyChange();
  return true;
}

export function getPlayerPrefs(): PlayerPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  return {
    ...DEFAULT_PREFS,
    ...safeParse<Partial<PlayerPrefs>>(localStorage.getItem(PREFS_KEY), {}),
  };
}

export function savePlayerPrefs(partial: Partial<PlayerPrefs>): PlayerPrefs {
  const next = { ...getPlayerPrefs(), ...partial };
  if (typeof window !== "undefined") {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  }
  return next;
}

export function exportLibraryJson(): string {
  return JSON.stringify(
    {
      app: "aniNeko",
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: getWatchProgressList(),
      watchlist: getWatchlist(),
      prefs: getPlayerPrefs(),
    },
    null,
    2
  );
}

export function importLibraryJson(jsonText: string): {
  progressCount: number;
  watchlistCount: number;
} {
  const parsed = JSON.parse(jsonText) as {
    progress?: WatchProgressEntry[];
    watchlist?: WatchlistEntry[];
    prefs?: Partial<PlayerPrefs>;
  };
  const progress = Array.isArray(parsed.progress) ? parsed.progress : [];
  const watchlist = Array.isArray(parsed.watchlist) ? parsed.watchlist : [];
  if (typeof window !== "undefined") {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    if (parsed.prefs) {
      savePlayerPrefs(parsed.prefs);
    }
    notifyChange();
  }
  return {
    progressCount: progress.length,
    watchlistCount: watchlist.length,
  };
}
