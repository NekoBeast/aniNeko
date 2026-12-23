"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Download,
  History,
  Info,
  Trash2,
  Upload,
} from "lucide-react";
import {
  exportLibraryJson,
  getWatchlist,
  getWatchProgressList,
  importLibraryJson,
  removeWatchProgress,
  STORAGE_EVENT,
  toggleWatchlist,
  type WatchlistEntry,
  type WatchProgressEntry,
} from "@/lib/storage";
import { animeDetailsHref } from "@/lib/anime/links";
import { AnimeImage } from "./AnimeImage";

export function WatchlistClient() {
  const [tab, setTab] = useState<"watchlist" | "history">("watchlist");
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [history, setHistory] = useState<WatchProgressEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      setWatchlist(getWatchlist());
      setHistory(getWatchProgressList());
    };
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, []);

  const handleExport = () => {
    const json = exportLibraryJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anineko-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Exported library JSON backup.");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importLibraryJson(text);
      setNotice(
        `Imported ${res.watchlistCount} bookmarked anime and ${res.progressCount} history entries.`
      );
    } catch {
      setNotice("Invalid backup JSON file.");
    }
    e.target.value = "";
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Your aniNeko Library
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Stored locally in your browser — no account or tracking required.
            Export or import JSON anytime. Playback and automatic history
            tracking are unavailable on GitHub Pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#101013] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#ff7a18]/60 hover:bg-zinc-900"
          >
            <Download className="h-3.5 w-3.5 text-[#ff7a18]" />
            Export Backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#101013] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#ff7a18]/60 hover:bg-zinc-900"
          >
            <Upload className="h-3.5 w-3.5 text-[#ff7a18]" />
            Import Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImport(e)}
            className="hidden"
          />
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#ff7a18]/40 bg-[#ff7a18]/10 px-4 py-2.5 text-sm text-[#ff9f43]">
          {notice}
        </div>
      )}

      <div className="inline-flex rounded-xl border border-zinc-800 bg-[#101013] p-1">
        <button
          type="button"
          onClick={() => setTab("watchlist")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "watchlist"
              ? "bg-[#ff7a18] text-black"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          Watchlist ({watchlist.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "history"
              ? "bg-[#ff7a18] text-black"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <History className="h-4 w-4" />
          Watch History ({history.length})
        </button>
      </div>

      {tab === "watchlist" ? (
        watchlist.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#101013] py-16 text-center space-y-3">
            <p className="text-lg font-semibold text-white">
              Your watchlist is empty
            </p>
            <p className="text-sm text-zinc-400">
              Click the bookmark icon on any anime card to save it here.
            </p>
            <Link
              href="/browse"
              className="inline-block rounded-xl bg-[#ff7a18] px-5 py-2.5 text-sm font-bold text-black"
            >
              Browse Anime
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {watchlist.map((item) => (
              <div
                key={item.id}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#101013] transition hover:border-[#ff7a18]/50"
              >
                <Link
                  href={animeDetailsHref(item.id)}
                  className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900"
                >
                  <AnimeImage
                    src={item.coverUrl}
                    alt={item.title}
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ff7a18] text-black">
                      <Info className="h-5 w-5" />
                    </span>
                  </div>
                </Link>
                <div className="flex items-start justify-between gap-2 p-3">
                  <Link
                    href={animeDetailsHref(item.id)}
                    className="line-clamp-2 text-sm font-medium text-zinc-100 hover:text-[#ff7a18]"
                  >
                    {item.title}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => toggleWatchlist(item)}
                    className="shrink-0 rounded p-1 text-zinc-500 hover:text-[#ff7a18]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : history.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#101013] py-16 text-center space-y-3">
          <p className="text-lg font-semibold text-white">
            No watch history yet
          </p>
          <p className="text-sm text-zinc-400">
            Imported episode history remains available here, but this static
            version cannot add new playback progress.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((entry) => {
            const pct =
              entry.duration > 0
                ? Math.min(100, Math.round((entry.currentTime / entry.duration) * 100))
                : 0;
            return (
              <div
                key={entry.animeId}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#101013] p-3.5"
              >
                <Link
                  href={animeDetailsHref(entry.animeId, entry.episode)}
                  className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-900"
                >
                  <AnimeImage
                    src={entry.coverUrl}
                    alt={entry.title}
                    sizes="64px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Link
                    href={animeDetailsHref(entry.animeId, entry.episode)}
                    className="line-clamp-1 text-sm font-semibold text-white hover:text-[#ff7a18]"
                  >
                    {entry.title}
                  </Link>
                  <p className="text-xs text-zinc-400">
                    Episode {entry.episode}
                    {entry.episodeTitle ? ` — ${entry.episodeTitle}` : ""}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-[#ff7a18]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeWatchProgress(entry.animeId)}
                  aria-label="Delete history item"
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-900 hover:text-[#ff7a18]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
