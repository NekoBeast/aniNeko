import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { fetchSearch } from "@/lib/anime/miruro";
import { BrowseClient } from "@/components/BrowseClient";
import type { SearchFilters, SearchResponse } from "@/lib/anime/types";

export const metadata: Metadata = {
  title: "Browse Anime",
};

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

async function BrowseContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();
  const sp = await searchParams;
  const filters: SearchFilters = {
    q: firstParam(sp.q),
    sort: firstParam(sp.sort) ?? (firstParam(sp.q) ? undefined : "POPULARITY_DESC"),
    format: firstParam(sp.format),
    status: firstParam(sp.status),
    genres: firstParam(sp.genres),
    tracks: firstParam(sp.tracks),
  };

  let data: SearchResponse = { items: [], nextCursor: null, hasMore: false };
  try {
    data = await fetchSearch(filters);
  } catch {
    // Render empty catalog state if upstream is temporarily unavailable
  }

  return (
    <BrowseClient
      key={JSON.stringify(filters)}
      initialFilters={filters}
      initialItems={data.items}
      initialCursor={data.nextCursor}
      initialHasMore={data.hasMore}
    />
  );
}

export default function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-40 animate-pulse rounded-2xl bg-white/5 mb-8" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] animate-pulse rounded-2xl bg-white/5"
              />
            ))}
          </div>
        </div>
      }
    >
      <BrowseContent searchParams={searchParams} />
    </Suspense>
  );
}
