"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History, Play, Trash2 } from "lucide-react";
import {
  getWatchProgressList,
  removeWatchProgress,
  STORAGE_EVENT,
  type WatchProgressEntry,
} from "@/lib/storage";
import { AnimeImage } from "./AnimeImage";

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function ContinueWatchingRail() {
  const [entries, setEntries] = useState<WatchProgressEntry[]>([]);

  useEffect(() => {
    const sync = () => setEntries(getWatchProgressList().slice(0, 12));
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, []);

  if (entries.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#ff7a18]" />
          <h2 className="text-xl font-bold tracking-tight text-white">
            Continue Watching
          </h2>
        </div>
        <Link
          href="/watchlist"
          className="text-xs font-semibold text-zinc-400 transition hover:text-[#ff7a18]"
        >
          Manage History →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {entries.map((entry) => {
          const pct =
            entry.duration > 0
              ? Math.min(
                  100,
                  Math.max(4, Math.round((entry.currentTime / entry.duration) * 100))
                )
              : 15;
          return (
            <div
              key={entry.animeId}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#101013] transition hover:border-[#ff7a18]/60"
            >
              <Link
                href={`/watch/${entry.animeId}?ep=${entry.episode}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900"
              >
                <AnimeImage
                  src={entry.coverUrl}
                  alt={entry.title}
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff7a18] text-black shadow-lg">
                    <Play className="h-4 w-4 fill-black ml-0.5" />
                  </span>
                </div>
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
                  <span className="rounded bg-[#ff7a18] px-1.5 py-0.5 text-black font-bold">
                    EP {entry.episode}
                  </span>
                  <span className="rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
                    {formatClock(entry.currentTime)}
                  </span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-800">
                  <div
                    className="h-full bg-[#ff7a18]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>

              <div className="flex items-start justify-between gap-2 p-2.5">
                <Link
                  href={`/watch/${entry.animeId}?ep=${entry.episode}`}
                  className="line-clamp-1 text-xs font-medium text-zinc-100 hover:text-[#ff7a18]"
                >
                  {entry.title}
                </Link>
                <button
                  type="button"
                  aria-label={`Remove ${entry.title} from history`}
                  onClick={() => removeWatchProgress(entry.animeId)}
                  className="shrink-0 rounded p-0.5 text-zinc-500 transition hover:text-[#ff7a18]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
