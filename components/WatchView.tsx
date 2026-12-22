"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Calendar,
  Clock,
  Film,
  ListVideo,
  Play,
  Search,
  Star,
} from "lucide-react";
import type { WatchPayload } from "@/lib/anime/types";
import {
  isInWatchlist,
  STORAGE_EVENT,
  toggleWatchlist,
} from "@/lib/storage";
import { AnimePlayer } from "./AnimePlayer";
import { AnimeCard } from "./AnimeCard";
import { AnimeImage } from "./AnimeImage";

const EP_CHUNK_SIZE = 50;

export function WatchView({ payload }: { payload: WatchPayload }) {
  const router = useRouter();
  const { media, episodes, currentEpisode, episodeNumber, tracks } = payload;

  const [theaterMode, setTheaterMode] = useState(false);
  const [epSearch, setEpSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const [chunkIndex, setChunkIndex] = useState(() => {
    const idx = episodes.findIndex((e) => e.number === episodeNumber);
    return idx >= 0 ? Math.floor(idx / EP_CHUNK_SIZE) : 0;
  });

  useEffect(() => {
    const sync = () => setSaved(isInWatchlist(media.id));
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, [media.id]);

  const currentIdx = useMemo(
    () => episodes.findIndex((e) => e.number === episodeNumber),
    [episodes, episodeNumber]
  );
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx >= 0 && currentIdx + 1 < episodes.length;

  const navigateEpisode = useCallback(
    (delta: -1 | 1) => {
      if (currentIdx < 0) return;
      const target = episodes[currentIdx + delta];
      if (!target) return;
      router.push(`/watch/${media.id}?ep=${target.number}`);
    },
    [currentIdx, episodes, media.id, router]
  );

  const chunks = useMemo(() => {
    const groups: { label: string; start: number; end: number }[] = [];
    for (let i = 0; i < episodes.length; i += EP_CHUNK_SIZE) {
      const slice = episodes.slice(i, i + EP_CHUNK_SIZE);
      if (slice.length > 0) {
        groups.push({
          label: `${slice[0].number}–${slice[slice.length - 1].number}`,
          start: i,
          end: i + EP_CHUNK_SIZE,
        });
      }
    }
    return groups;
  }, [episodes]);

  const displayedEpisodes = useMemo(() => {
    const q = epSearch.trim().toLowerCase();
    if (q) {
      return episodes.filter(
        (ep) =>
          String(ep.number).includes(q) ||
          (ep.title && ep.title.toLowerCase().includes(q))
      );
    }
    const range = chunks[chunkIndex];
    if (!range) return episodes;
    return episodes.slice(range.start, range.end);
  }, [episodes, epSearch, chunks, chunkIndex]);

  const EpisodeSidebar = (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#101013] max-h-[680px]">
      <div className="border-b border-zinc-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListVideo className="h-4 w-4 text-[#ff7a18]" />
            <h2 className="text-sm font-bold text-white">
              Episodes ({episodes.length})
            </h2>
          </div>
          {chunks.length > 1 && !epSearch && (
            <select
              value={chunkIndex}
              onChange={(e) => setChunkIndex(Number(e.target.value))}
              aria-label="Episode range"
              className="rounded-lg border border-zinc-800 bg-[#070709] px-2 py-1 text-xs text-zinc-200 focus:outline-none"
            >
              {chunks.map((c, idx) => (
                <option key={c.label} value={idx}>
                  Ep {c.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={epSearch}
            onChange={(e) => setEpSearch(e.target.value)}
            placeholder="Find episode # or title..."
            className="w-full rounded-xl border border-zinc-800 bg-[#070709] py-2 pl-8 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff7a18]/70 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-zinc-800/60 p-2 space-y-1">
        {displayedEpisodes.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            No matching episodes
          </p>
        ) : (
          displayedEpisodes.map((ep) => {
            const active = ep.number === episodeNumber;
            return (
              <Link
                key={ep.id}
                href={`/watch/${media.id}?ep=${ep.number}`}
                className={`flex items-center gap-3 rounded-xl p-2 transition ${
                  active
                    ? "bg-[#ff7a18]/15 border border-[#ff7a18]/45"
                    : "hover:bg-zinc-900 border border-transparent"
                }`}
              >
                <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                  {ep.image ? (
                    <AnimeImage
                      src={ep.image}
                      alt={ep.title || `Episode ${ep.number}`}
                      sizes="96px"
                      fallbackText={`EP ${ep.number}`}
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-xs font-bold text-zinc-500">
                      EP {ep.number}
                    </div>
                  )}
                  <span
                    className={`absolute bottom-1 left-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active
                        ? "bg-[#ff7a18] text-black"
                        : "bg-black/80 text-zinc-200"
                    }`}
                  >
                    {ep.number}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`line-clamp-1 text-xs font-semibold ${
                        active ? "text-[#ff9f43]" : "text-zinc-100"
                      }`}
                    >
                      {ep.title || `Episode ${ep.number}`}
                    </p>
                    {ep.filler && (
                      <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-300">
                        Filler
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                    {ep.duration ? (
                      <span>{Math.round(ep.duration / 60)}m</span>
                    ) : null}
                    {ep.airDate && <span>{ep.airDate}</span>}
                    {active && (
                      <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#ff7a18]">
                        <Play className="h-3 w-3 fill-[#ff7a18]" />
                        Now
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb & title header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href="/browse" className="hover:text-white">
              Browse
            </Link>
            <span>/</span>
            <span className="truncate text-zinc-200">{media.displayTitle}</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            {media.displayTitle}{" "}
            <span className="text-[#ff7a18]">· Episode {episodeNumber}</span>
          </h1>
          {currentEpisode?.title && (
            <p className="text-sm text-zinc-400">{currentEpisode.title}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSaved(toggleWatchlist(media))}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
            saved
              ? "border-[#ff7a18]/60 bg-[#ff7a18]/15 text-[#ff9f43]"
              : "border-zinc-700 bg-[#101013] text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
          }`}
        >
          <Bookmark
            className={`h-4 w-4 ${saved ? "fill-[#ff7a18] text-[#ff7a18]" : ""}`}
          />
          {saved ? "Saved in Watchlist" : "Add to Watchlist"}
        </button>
      </div>

      {/* Player + Episodes */}
      <div
        className={`grid gap-6 ${
          theaterMode ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[1fr_360px]"
        }`}
      >
        <AnimePlayer
          key={`${media.id}-${episodeNumber}`}
          animeId={media.id}
          animeTitle={media.displayTitle}
          coverUrl={media.coverUrl}
          episodeNumber={episodeNumber}
          episodeTitle={currentEpisode?.title}
          tracks={tracks}
          hasPrev={hasPrev}
          hasNext={hasNext}
          theaterMode={theaterMode}
          onToggleTheater={() => setTheaterMode((v) => !v)}
          onNavigateEpisode={navigateEpisode}
        />

        {EpisodeSidebar}
      </div>

      {/* Anime Details Card */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-zinc-800 bg-[#101013] p-6 md:grid-cols-[200px_1fr]">
        <div className="relative mx-auto aspect-[2/3] w-44 overflow-hidden rounded-xl bg-zinc-900 shadow-xl md:w-full">
          <AnimeImage
            src={media.coverUrl}
            alt={media.displayTitle}
            sizes="200px"
            className="object-cover"
          />
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              {media.displayTitle}
            </h2>
            {(media.title.romaji || media.title.native) && (
              <p className="mt-0.5 text-xs text-zinc-400">
                {[media.title.romaji, media.title.native]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {media.averageScore && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-[#ff7a18] text-[#ff7a18]" />
                {(media.averageScore / 10).toFixed(1)}
              </span>
            )}
            {media.format && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-200">
                <Film className="h-3.5 w-3.5 text-[#ff7a18]" />
                {media.format}
              </span>
            )}
            {(media.season || media.seasonYear) && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-200">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                {[media.season, media.seasonYear].filter(Boolean).join(" ")}
              </span>
            )}
            {media.durationMinutes && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-200">
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                {media.durationMinutes} min/ep
              </span>
            )}
            {media.status && (
              <span className="rounded-lg border border-[#ff7a18]/35 bg-[#ff7a18]/15 px-2.5 py-1 font-semibold text-[#ff9f43]">
                {media.status.replace(/_/g, " ")}
              </span>
            )}
          </div>

          {media.genres && media.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {media.genres.map((g) => (
                <Link
                  key={g}
                  href={`/browse?genres=${encodeURIComponent(g)}`}
                  className="rounded-full border border-zinc-800 bg-[#070709] px-3 py-1 text-xs text-zinc-300 hover:border-[#ff7a18]/60 hover:text-white"
                >
                  {g}
                </Link>
              ))}
            </div>
          )}

          {media.description && (
            <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
              {media.description.replace(/<[^>]+>/g, "")}
            </p>
          )}

          {media.studios && media.studios.length > 0 && (
            <p className="text-xs text-zinc-400">
              <span className="font-semibold text-zinc-200">Studios:</span>{" "}
              {media.studios.join(", ")}
            </p>
          )}
        </div>
      </section>

      {/* Seasons */}
      {payload.seasons.length > 1 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Seasons &amp; Sequels</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">
            {payload.seasons.map((item) => (
              <AnimeCard key={`season-${item.id}`} anime={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {payload.recommendations.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">
            Recommended For You
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
            {payload.recommendations.slice(0, 12).map((item) => (
              <AnimeCard key={`rec-${item.id}`} anime={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
