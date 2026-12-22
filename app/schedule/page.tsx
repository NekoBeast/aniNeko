import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { fetchWeeklySchedule } from "@/lib/anime/anilist";
import { ScheduleClient } from "@/components/ScheduleClient";
import type { ScheduleItem } from "@/lib/anime/types";

export const metadata: Metadata = {
  title: "Weekly Schedule",
};

async function ScheduleContent() {
  await connection();
  let items: ScheduleItem[] = [];
  let nowUnix = 0;
  try {
    const res = await fetchWeeklySchedule();
    items = res.items;
    nowUnix = res.fetchedAtUnix;
  } catch {
    items = [];
  }
  return <ScheduleClient items={items} nowUnix={nowUnix} />;
}

export default function SchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-16 w-72 animate-pulse rounded-2xl bg-white/5" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-white/5"
              />
            ))}
          </div>
        </div>
      }
    >
      <ScheduleContent />
    </Suspense>
  );
}
