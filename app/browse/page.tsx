import { Suspense } from "react";
import type { Metadata } from "next";
import { BrowseClient } from "@/components/BrowseClient";

export const metadata: Metadata = {
  title: "Browse Anime",
};

export default function BrowsePage() {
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
      <BrowseClient />
    </Suspense>
  );
}
