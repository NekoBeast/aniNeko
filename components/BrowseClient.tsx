"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Loader2, Search, X } from "lucide-react";
import type { AnimeCard as AnimeCardType, SearchFilters } from "@/lib/anime/types";
import { fetchAnimeSearch } from "@/lib/anime/anilist";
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

function filtersFromSearch(search: string): SearchFilters {
  const params = new URLSearchParams(search);
  const q = params.get("q") || undefined;
  return {
    q,
    sort: params.get("sort") || (q ? undefined : "POPULARITY_DESC"),
    format: params.get("format") || undefined,
    status: params.get("status") || undefined,
    genres: params.get("genres") || undefined,
  };
}

export function BrowseClient() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  return <BrowseResults key={searchKey} searchKey={searchKey} />;
}

function BrowseResults({ searchKey }: { searchKey: string }) {
  const router = useRouter();
  const initialFilters = useMemo(
    () => filtersFromSearch(searchKey),
    [searchKey]
  );
  const [filters, setFilters] = useState(initialFilters);
  const [items, setItems] = useState<AnimeCardType[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(async (next: SearchFilters, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAnimeSearch(next, signal);
      setItems(data.items);
      setCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (cause) {
      if (!signal?.aborted) {
        setError(cause instanceof Error ? cause.message : "Search failed");
        setItems([]);
        setCursor(null);
        setHasMore(false);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAnimeSearch(initialFilters, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setItems(data.items);
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : "Search failed");
        setItems([]);
        setCursor(null);
        setHasMore(false);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [initialFilters]);

  const applyFilters = (next: SearchFilters) => {
    setFilters(next);
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.sort) sp.set("sort", next.sort);
    if (next.format) sp.set("format", next.format);
    if (next.status) sp.set("status", next.status);
    if (next.genres) sp.set("genres", next.genres);

    const qs = sp.toString();
    if (qs === searchKey) {
      void runSearch(next);
    } else {
      router.replace(qs ? `/browse?${qs}` : "/browse", { scroll: false });
    }
  };

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const data = await fetchAnimeSearch({ ...filters, cursor });
      setItems((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        return [...prev, ...data.items.filter((x) => !seen.has(x.id))];
      });
      setCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load more");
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
            Search and filter the AniList catalog by title, genre, format, and
            airing status.
          </p>
        </div>

        {(filters.q ||
          filters.genres ||
          filters.format ||
          filters.status ||
          filters.sort) && (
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200"
        >
          Could not load the AniList catalog: {error}
        </div>
      )}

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
