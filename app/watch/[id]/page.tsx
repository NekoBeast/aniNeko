import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { fetchWatchPayload } from "@/lib/anime/miruro";
import { WatchView } from "@/components/WatchView";
import type { WatchPayload } from "@/lib/anime/types";

export const metadata: Metadata = {
  title: "Watch Anime",
};

async function WatchContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();
  const { id } = await params;
  const sp = await searchParams;
  const epRaw = Array.isArray(sp.ep) ? sp.ep[0] : sp.ep;
  const ep = epRaw ? Number(epRaw) : 1;

  let payload: WatchPayload | null = null;
  let errorMessage: string | null = null;

  try {
    payload = await fetchWatchPayload(id, Number.isFinite(ep) ? ep : 1);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load anime stream";
  }

  if (!payload) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-zinc-800 bg-[#101013] p-8 space-y-4">
          <h1 className="text-2xl font-bold text-white">
            Unable to load this anime
          </h1>
          <p className="text-sm text-zinc-400">{errorMessage}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-xl bg-[#ff7a18] px-5 py-2.5 text-sm font-bold text-black"
            >
              Back Home
            </Link>
            <Link
              href="/browse"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WatchView
      key={`${payload.media.id}-${payload.episodeNumber}`}
      payload={payload}
    />
  );
}

export default function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="h-10 w-80 animate-pulse rounded-xl bg-white/5" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <div className="aspect-video animate-pulse rounded-2xl bg-white/5" />
            <div className="h-[520px] animate-pulse rounded-2xl bg-white/5" />
          </div>
        </div>
      }
    >
      <WatchContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
