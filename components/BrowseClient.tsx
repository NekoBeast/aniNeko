"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, Loader2, Search, X } from "lucide-react";
import type { AnimeCard as AnimeCardType, SearchFilters } from "@/lib/anime/types";
import { AnimeCard } from "./AnimeCard";

const GENRE_OPTIONS = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mecha",
  "Mystery",
  "Psychological",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

const SORT_OPTIONS = [
  { value: "", label: "Default Relevance" },
  { value: "POPULARITY_DESC", label: "Most Popular" },
  { value: "TRENDING_DESC", label: "Trending Now" },
  { value: "SCORE_DESC", label: "Highest Rated" },
  { value: "START_DATE_DESC", label: "Newest First" },
];

const FORMAT_OPTIONS = [
  { value: "", label: "All Formats" },
  { value: "TV", label: "TV Series" },
  { value: "MOVIE", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "SPECIAL", label: "Special" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "RELEASING", label: "Currently Airing" },
  { value: "FINISHED", label: "Finished Airing" },
  { value: "NOT_YET_RELEASED", label: "Upcoming" },
];

const TRACK_OPTIONS = [
  { value: "", label: "Sub & Dub" },
  { value: "sub", label: "Subtitled" },
  { value: "dub", label: "English Dub" },
];

export function BrowseClient({
  initialFilters,
  initialItems,
  initialCursor,
  initialHasMore,
}: {
  initialFilters: SearchFilters;
  initialItems: AnimeCardType[];
  initialCursor: string | null;
  initialHasMore: boolean;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [items, setItems] = useState<AnimeCardType[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const applyFilters = async (next: SearchFilters) => {
    setFilters(next);
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.sort) sp.set("sort", next.sort);
    if (next.format) sp.set("format", next.format);
    if (next.status) sp.set("status", next.status);
    if (next.genres) sp.set("genres", next.genres);
    if (next.tracks) sp.set("tracks", next.tracks);

    const qs = sp.toString();
    router.replace(qs ? `/browse?${qs}` : "/browse", { scroll: false });

    setLoading(true);
    try {
      const res = await fetch(`/api/anime/search${qs ? `?${qs}` : ""}`);
      if (res.ok) {
        const data = (await res.json()) as {
          items: AnimeCardType[];
          nextCursor: string | null;
          hasMore: boolean;
        };
        setItems(data.items);
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const sp = new URLSearchParams();
      if (filters.q) sp.set("q", filters.q);
      if (filters.sort) sp.set("sort", filters.sort);
      if (filters.format) sp.set("format", filters.format);
      if (filters.status) sp.set("status", filters.status);
      if (filters.genres) sp.set("genres", filters.genres);
      if (filters.tracks) sp.set("tracks", filters.tracks);
      sp.set("cursor", cursor);

      const res = await fetch(`/api/anime/search?${sp.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          items: AnimeCardType[];
          nextCursor: string | null;
          hasMore: boolean;
        };
        setItems((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...prev, ...data.items.filter((x) => !seen.has(x.id))];
        });
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const activeGenres = (filters.genres ?? "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  const toggleGenre = (genre: string) => {
    const nextList = activeGenres.includes(genre)
      ? activeGenres.filter((g) => g !== genre)
      : [...activeGenres, genre];
    void applyFilters({
      ...filters,
      genres: nextList.join(",") || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Browse Anime Catalog
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Search and filter across thousands of subbed &amp; dubbed anime series
            and movies.
          </p>
        </div>

        {(filters.q ||
          filters.genres ||
          filters.format ||
          filters.status ||
          filters.sort ||
          filters.tracks) && (
          <button
            type="button"
            onClick={() => void applyFilters({})}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#ff7a18]/60 hover:text-white"
          >
            <X className="h-3.5 w-3.5 text-[#ff7a18]" />
            Reset All Filters
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#101013] p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void applyFilters(filters);
            }}
            className="relative lg:col-span-2"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={filters.q ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, q: e.target.value }))
              }
              placeholder="Title keyword..."
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#ff7a18]/70 focus:outline-none"
            />
          </form>

          <select
            value={filters.sort ?? ""}
            onChange={(e) =>
              void applyFilters({ ...filters, sort: e.target.value || undefined })
            }
            aria-label="Sort order"
            className="rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#ff7a18]/70 focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            value={filters.format ?? ""}
            onChange={(e) =>
              void applyFilters({
                ...filters,
                format: e.target.value || undefined,
              })
            }
            aria-label="Anime format"
            className="rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#ff7a18]/70 focus:outline-none"
          >
            {FORMAT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            value={filters.status ?? ""}
            onChange={(e) =>
              void applyFilters({
                ...filters,
                status: e.target.value || undefined,
              })
            }
            aria-label="Airing status"
            className="rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#ff7a18]/70 focus:outline-none"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            value={filters.tracks ?? ""}
            onChange={(e) =>
              void applyFilters({
                ...filters,
                tracks: e.target.value || undefined,
              })
            }
            aria-label="Audio or subtitle track"
            className="rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#ff7a18]/70 focus:outline-none"
          >
            {TRACK_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {/* Genre chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400">
            <Filter className="h-3.5 w-3.5 text-[#ff7a18]" /> Genres:
          </span>
          {GENRE_OPTIONS.map((genre) => {
            const active = activeGenres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-[#ff7a18] font-semibold text-black shadow"
                    : "border border-zinc-800 bg-[#070709] text-zinc-300 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#ff7a18]" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#101013] py-16 text-center">
          <p className="text-lg font-semibold text-white">
            No matching anime found
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing a genre filter or searching with another title.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>

          {hasMore && cursor && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#101013] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#ff7a18] hover:bg-zinc-900 disabled:opacity-50"
              >
                {loadingMore && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#ff7a18]" />
                )}
                {loadingMore ? "Loading more..." : "Load More Anime"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
