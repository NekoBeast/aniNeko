"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Film,
  Info,
  Star,
  X,
} from "lucide-react";
import type { AnimeCard } from "@/lib/anime/types";
import {
  isInWatchlist,
  STORAGE_EVENT,
  toggleWatchlist,
} from "@/lib/storage";
import { animeDetailsHref } from "@/lib/anime/links";
import { AnimeImage } from "./AnimeImage";

export function HeroSpotlight({ items }: { items: AnimeCard[] }) {
  const [index, setIndex] = useState(0);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const list = useMemo(() => items.slice(0, 8), [items]);
  const current = list[index] ?? list[0];

  useEffect(() => {
    if (list.length <= 1 || trailerId) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [list.length, trailerId]);

  useEffect(() => {
    const sync = () => {
      const map: Record<string, boolean> = {};
      for (const item of list) {
        map[item.id] = isInWatchlist(item.id);
      }
      setSavedIds(map);
    };
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, [list]);

  if (!current) return null;

  const bgImage =
    current.backdropUrl || current.bannerUrl || current.coverUrl;
  const saved = Boolean(savedIds[current.id]);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#0b0b0d] shadow-2xl shadow-black/70">
      {/* Background artwork */}
      <div className="relative flex min-h-[340px] items-end sm:min-h-[430px] lg:min-h-[500px]">
        {bgImage && (
          <AnimeImage
            key={current.id}
            src={bgImage}
            alt={current.displayTitle}
            sizes="100vw"
            priority
            className="object-cover object-center opacity-55 transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050506] via-[#050506]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/45 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex w-full flex-col gap-5 p-4 sm:p-8 lg:p-12">
          <div className="flex items-end justify-between gap-6 lg:gap-8">
            <div className="min-w-0 max-w-2xl space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold">
                <span className="rounded-md bg-[#ff7a18] px-2 py-0.5 sm:px-2.5 sm:py-1 text-black shadow-sm">
                  Spotlight #{index + 1}
                </span>
                {current.format && (
                  <span className="rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-zinc-200">
                    {current.format}
                  </span>
                )}
                {current.averageScore && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-zinc-100">
                    <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#ff7a18] text-[#ff7a18]" />
                    {(current.averageScore / 10).toFixed(1)}
                  </span>
                )}
                {current.episodeCounts?.sub ? (
                  <span className="rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-zinc-200">
                    SUB {current.episodeCounts.sub}
                    {current.episodeCount ? ` / ${current.episodeCount}` : ""}
                  </span>
                ) : null}
                {current.episodeCounts?.dub ? (
                  <span className="rounded-md border border-[#ff7a18]/40 bg-[#ff7a18]/15 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[#ff9f43]">
                    DUB {current.episodeCounts.dub}
                  </span>
                ) : null}
              </div>

              {current.logoUrl ? (
                <div className="py-0.5">
                  <AnimeImage
                    src={current.logoUrl}
                    alt={current.displayTitle}
                    fill={false}
                    width={420}
                    height={120}
                    className="max-h-14 sm:max-h-20 lg:max-h-24 w-auto max-w-full object-contain drop-shadow-[0_6px_20px_rgba(0,0,0,0.9)]"
                  />
                  <h1 className="sr-only">{current.displayTitle}</h1>
                </div>
              ) : (
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl line-clamp-2">
                  {current.displayTitle}
                </h1>
              )}

              {current.genres && current.genres.length > 0 && (
                <div className="hidden xs:flex sm:flex flex-wrap gap-1.5">
                  {current.genres.slice(0, 4).map((g) => (
                    <Link
                      key={g}
                      href={`/browse?genres=${encodeURIComponent(g)}`}
                      className="rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-0.5 text-xs text-zinc-300 transition hover:border-[#ff7a18]/60 hover:text-white"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              )}

              {current.description && (
                <p className="line-clamp-2 sm:line-clamp-3 text-xs sm:text-sm lg:text-base leading-relaxed text-zinc-300">
                  {current.description.replace(/<[^>]+>/g, "")}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                <Link
                  href={animeDetailsHref(current.id)}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#ff7a18] px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold text-black shadow-lg shadow-[#ff7a18]/20 transition hover:bg-[#ff8e3c] whitespace-nowrap"
                >
                  <Info className="h-4 w-4" />
                  Anime Details
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    const next = toggleWatchlist(current);
                    setSavedIds((prev) => ({ ...prev, [current.id]: next }));
                  }}
                  className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                    saved
                      ? "border-[#ff7a18]/60 bg-[#ff7a18]/15 text-[#ff9f43]"
                      : "border-zinc-700 bg-zinc-900/90 text-zinc-100 hover:border-zinc-500 hover:bg-zinc-800"
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 shrink-0 ${
                      saved ? "fill-[#ff7a18] text-[#ff7a18]" : ""
                    }`}
                  />
                  <span>{saved ? "Saved" : "Watchlist"}</span>
                </button>

                {current.trailerYoutubeId && (
                  <button
                    type="button"
                    onClick={() => setTrailerId(current.trailerYoutubeId ?? null)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-black/70 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
                  >
                    <Film className="h-4 w-4 text-[#ff7a18]" />
                    <span className="hidden sm:inline">Trailer</span>
                  </button>
                )}
              </div>
            </div>

            {/* Clean poster preview on tablets and desktops */}
            {current.coverUrl && (
              <Link
                href={animeDetailsHref(current.id)}
                className="relative hidden md:block md:h-52 md:w-36 lg:h-64 lg:w-44 shrink-0 overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-900 shadow-2xl transition hover:border-[#ff7a18]"
              >
                <AnimeImage
                  src={current.coverUrl}
                  alt={current.displayTitle}
                  sizes="176px"
                  className="object-cover"
                />
              </Link>
            )}
          </div>

          {/* Controls */}
          {list.length > 1 && (
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                {list.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Spotlight ${i + 1}: ${item.displayTitle}`}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index
                        ? "w-6 sm:w-8 bg-[#ff7a18]"
                        : "w-2 sm:w-2.5 bg-zinc-600 hover:bg-zinc-400"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous spotlight"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + list.length) % list.length)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition hover:border-[#ff7a18] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next spotlight"
                  onClick={() => setIndex((prev) => (prev + 1) % list.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition hover:border-[#ff7a18] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Trailer Modal */}
      {trailerId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-sm"
          onClick={() => setTrailerId(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#101013] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 py-3">
              <span className="truncate text-sm font-semibold text-white">
                {current.displayTitle} — Official Trailer
              </span>
              <button
                type="button"
                onClick={() => setTrailerId(null)}
                aria-label="Close trailer"
                className="shrink-0 rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${encodeURIComponent(trailerId)}?autoplay=1`}
                title="Anime trailer"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
