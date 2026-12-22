"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Play, Star } from "lucide-react";
import type { AnimeCard as AnimeCardType } from "@/lib/anime/types";
import {
  isInWatchlist,
  STORAGE_EVENT,
  toggleWatchlist,
} from "@/lib/storage";
import { AnimeImage } from "./AnimeImage";

export function AnimeCard({
  anime,
  badgeText,
}: {
  anime: AnimeCardType;
  badgeText?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isInWatchlist(anime.id));
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, [anime.id]);

  const href = anime.latestEpisode
    ? `/watch/${anime.id}?ep=${anime.latestEpisode}`
    : `/watch/${anime.id}`;

  const subCount = anime.episodeCounts?.sub ?? anime.episodeCount;
  const dubCount = anime.episodeCounts?.dub;

  return (
    <div className="group relative flex flex-col">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-zinc-800/90 bg-[#101013] shadow-lg shadow-black/50 transition duration-300 group-hover:-translate-y-1 group-hover:border-[#ff7a18]/60">
        <Link href={href} className="block h-full w-full">
          <AnimeImage
            src={anime.coverUrl}
            alt={anime.displayTitle}
            className="object-cover transition duration-500 group-hover:scale-105"
          />

          {/* Subtle monochrome vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/10 to-black/35 opacity-85 transition group-hover:opacity-95" />

          {/* Hover play pill */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ff7a18] text-black shadow-xl shadow-black/60 transition-transform duration-200 group-hover:scale-110">
              <Play className="h-5 w-5 fill-black ml-0.5" />
            </span>
          </div>
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-start justify-between gap-2">
          {badgeText ? (
            <span className="rounded-md bg-[#ff7a18] px-2 py-0.5 text-[11px] font-bold tracking-wide text-black shadow">
              {badgeText}
            </span>
          ) : anime.averageScore ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-700/80 bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-zinc-100 backdrop-blur-md">
              <Star className="h-3 w-3 fill-[#ff7a18] text-[#ff7a18]" />
              {(anime.averageScore / 10).toFixed(1)}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSaved(toggleWatchlist(anime));
            }}
            aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
            className={`pointer-events-auto flex h-7 w-7 items-center justify-center rounded-md border backdrop-blur-md transition ${
              saved
                ? "border-[#ff7a18] bg-[#ff7a18] text-black"
                : "border-zinc-700/70 bg-black/70 text-zinc-200 hover:border-zinc-500 hover:text-white"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-black" : ""}`} />
          </button>
        </div>

        {/* Bottom episode & format strip */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            {subCount ? (
              <span className="rounded border border-zinc-700 bg-zinc-900/90 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-100 backdrop-blur-md">
                SUB {subCount}
              </span>
            ) : null}
            {dubCount ? (
              <span className="rounded border border-[#ff7a18]/35 bg-[#ff7a18]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#ff9f43] backdrop-blur-md">
                DUB {dubCount}
              </span>
            ) : null}
          </div>
          {anime.format && (
            <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 backdrop-blur-md">
              {anime.format}
            </span>
          )}
        </div>
      </div>

      <Link
        href={href}
        className="mt-2.5 line-clamp-2 text-sm font-medium leading-snug text-zinc-100 transition group-hover:text-[#ff7a18]"
      >
        {anime.displayTitle}
      </Link>
      {(anime.seasonYear || anime.status) && (
        <p className="mt-0.5 truncate text-xs text-zinc-500">
          {[anime.seasonYear, anime.status?.replace(/_/g, " ")]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}
