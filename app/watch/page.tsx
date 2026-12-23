import { Suspense } from "react";
import type { Metadata } from "next";
import { AnimeDetailsPage } from "@/components/AnimeDetailsPage";

export const metadata: Metadata = {
  title: "Anime Details",
};

export default function WatchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-20 text-center text-sm text-zinc-400">
          Loading anime details...
        </div>
      }
    >
      <AnimeDetailsPage />
    </Suspense>
  );
}
