"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, ExternalLink, Info, Star } from "lucide-react";
import { fetchAnimeById } from "@/lib/anime/anilist";
import {
  isInWatchlist,
  STORAGE_EVENT,
  toggleWatchlist,
} from "@/lib/storage";
import type { AnimeCard } from "@/lib/anime/types";
import { AnimeImage } from "./AnimeImage";

export function AnimeDetailsPage() {
  const searchParams = useSearchParams();
  const animeId = searchParams.get("anime");
  return <AnimeDetails key={animeId} animeId={animeId} />;
}

function AnimeDetails({ animeId }: { animeId: string | null }) {
  const [anime, setAnime] = useState<AnimeCard | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!animeId) return;
    const controller = new AbortController();
    fetchAnimeById(animeId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (!result) {
          setError("Anime not found.");
          return;
        }
        setAnime(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : "Could not load details"
          );
        }
      });

    return () => {
      controller.abort();
    };
  }, [animeId]);

  useEffect(() => {
    if (!anime) return;
    const sync = () => setSaved(isInWatchlist(anime.id));
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, [anime]);

  if (!animeId || error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Anime details unavailable</h1>
        <p className="mt-3 text-sm text-zinc-400">
          {error ?? "No anime was selected."}
        </p>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center text-sm text-zinc-400">
        Loading anime details...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 rounded-2xl border border-zinc-800 bg-[#101013] p-6 sm:grid-cols-[200px_1fr]">
        <div className="relative mx-auto aspect-[2/3] w-44 overflow-hidden rounded-xl bg-zinc-900 sm:w-full">
          <AnimeImage
            src={anime.coverUrl}
            alt={anime.displayTitle}
            sizes="200px"
            className="object-cover"
          />
        </div>
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              {anime.displayTitle}
            </h1>
            {(anime.title.romaji || anime.title.native) && (
              <p className="mt-1 text-sm text-zinc-400">
                {[anime.title.romaji, anime.title.native]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {anime.averageScore && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-[#ff7a18] text-[#ff7a18]" />
                {(anime.averageScore / 10).toFixed(1)}
              </span>
            )}
            {[anime.format, anime.season, anime.seasonYear, anime.status]
              .filter(Boolean)
              .map((value) => (
                <span
                  key={value}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-200"
                >
                  {value}
                </span>
              ))}
          </div>

          {anime.description && (
            <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
              {anime.description.replace(/<[^>]+>/g, "")}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSaved(toggleWatchlist(anime))}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-[#ff7a18]/60"
            >
              <Bookmark
                className={`h-4 w-4 ${saved ? "fill-[#ff7a18] text-[#ff7a18]" : ""}`}
              />
              {saved ? "Saved to Watchlist" : "Add to Watchlist"}
            </button>
            <a
              href={`https://anilist.co/anime/${anime.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-zinc-500"
            >
              <ExternalLink className="h-4 w-4" />
              AniList
            </a>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-[#ff7a18]/30 bg-[#ff7a18]/10 p-4 text-sm text-zinc-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ff9f43]" />
        <p>
          Video playback is unavailable on GitHub Pages because it requires a
          server-side stream proxy.
        </p>
      </div>
    </div>
  );
}
