import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { fetchHomeFeed } from "@/lib/anime/miruro";
import { HomeFeedView } from "@/components/HomeFeedView";
import type { HomeFeed } from "@/lib/anime/types";

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-[440px] w-full animate-pulse rounded-3xl bg-white/5" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[2/3] animate-pulse rounded-2xl bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}

async function HomeContent() {
  await connection();
  let feed: HomeFeed | null = null;
  let errorMessage: string | null = null;

  try {
    feed = await fetchHomeFeed();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to reach anime feed";
  }

  if (!feed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-zinc-800 bg-[#101013] p-8 space-y-4">
          <h1 className="text-2xl font-bold text-white">
            Could not load live anime catalog
          </h1>
          <p className="text-sm text-zinc-400">{errorMessage}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/browse"
              className="rounded-xl bg-[#ff7a18] px-5 py-2.5 text-sm font-bold text-black"
            >
              Try Browse Search
            </Link>
            <Link
              href="/schedule"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200"
            >
              Airing Schedule
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <HomeFeedView feed={feed} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
