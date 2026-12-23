import Link from "next/link";
import { Flame, Sparkles, TrendingUp } from "lucide-react";
import type { HomeFeed } from "@/lib/anime/types";
import { animeDetailsHref } from "@/lib/anime/links";
import { HeroSpotlight } from "./HeroSpotlight";
import { AnimeCard } from "./AnimeCard";
import { AnimeImage } from "./AnimeImage";

const QUICK_GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Mystery",
  "Psychological",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

export function HomeFeedView({ feed }: { feed: HomeFeed }) {
  return (
    <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-6 sm:px-6 lg:px-8">
      {/* Spotlight */}
      {feed.hero.length > 0 && <HeroSpotlight items={feed.hero} />}

      {/* Genre quick pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Genres:
        </span>
        {QUICK_GENRES.map((genre) => (
          <Link
            key={genre}
            href={`/browse?genres=${encodeURIComponent(genre)}`}
            className="shrink-0 rounded-full border border-zinc-800 bg-[#101013] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-[#ff7a18]/60 hover:bg-[#ff7a18]/10 hover:text-white"
          >
            {genre}
          </Link>
        ))}
      </div>

      {/* Main content + Sidebar */}
      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1fr_320px]">
        <div className="space-y-12 min-w-0">
          {/* Discovery Rails */}
          {feed.rails.map((rail, idx) => (
            <section key={rail.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {idx === 0 ? (
                    <Flame className="h-5 w-5 text-[#ff7a18]" />
                  ) : idx === 1 ? (
                    <Sparkles className="h-5 w-5 text-zinc-200" />
                  ) : (
                    <TrendingUp className="h-5 w-5 text-[#ff9f43]" />
                  )}
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    {rail.title}
                  </h2>
                </div>
                <Link
                  href="/browse"
                  className="text-xs font-semibold text-zinc-400 transition hover:text-[#ff7a18]"
                >
                  Explore All →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {rail.items.slice(0, 15).map((anime) => (
                  <AnimeCard key={`${rail.id}-${anime.id}`} anime={anime} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Sidebar: Top Airing & Upcoming */}
        <aside className="space-y-8">
          {feed.airing.length > 0 && (
            <div className="rounded-2xl border border-zinc-800 bg-[#101013] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Top Airing</h3>
                <Link
                  href="/schedule"
                  className="text-xs font-medium text-[#ff7a18] hover:underline"
                >
                  Schedule →
                </Link>
              </div>
              <div className="space-y-3">
                {feed.airing.slice(0, 8).map((item, i) => (
                  <Link
                    key={item.id}
                    href={animeDetailsHref(item.id)}
                    className="group flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-zinc-900"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        i < 3
                          ? "border border-[#ff7a18]/40 bg-[#ff7a18]/15 text-[#ff9f43]"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      <AnimeImage
                        src={item.coverUrl}
                        alt={item.displayTitle}
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-zinc-100 transition group-hover:text-[#ff7a18]">
                        {item.displayTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {[
                          item.episodeCounts?.sub
                            ? `SUB ${item.episodeCounts.sub}`
                            : null,
                          item.episodeCounts?.dub
                            ? `DUB ${item.episodeCounts.dub}`
                            : null,
                          item.averageScore
                            ? `★ ${(item.averageScore / 10).toFixed(1)}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {feed.upcoming.length > 0 && (
            <div className="rounded-2xl border border-zinc-800 bg-[#101013] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Upcoming</h3>
                <Link
                  href="/browse?status=NOT_YET_RELEASED"
                  className="text-xs font-medium text-zinc-400 hover:text-[#ff7a18]"
                >
                  More →
                </Link>
              </div>
              <div className="space-y-3">
                {feed.upcoming.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={animeDetailsHref(item.id)}
                    className="group flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-zinc-900"
                  >
                    <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      <AnimeImage
                        src={item.coverUrl}
                        alt={item.displayTitle}
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-zinc-100 transition group-hover:text-[#ff7a18]">
                        {item.displayTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {[item.format, item.season, item.seasonYear]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
