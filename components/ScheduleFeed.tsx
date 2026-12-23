"use client";

import { useEffect, useState } from "react";
import { fetchWeeklySchedule } from "@/lib/anime/anilist";
import type { ScheduleItem } from "@/lib/anime/types";
import { ScheduleClient } from "./ScheduleClient";

export function ScheduleFeed() {
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [nowUnix, setNowUnix] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchWeeklySchedule(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setItems(result.items);
        setNowUnix(result.fetchedAtUnix);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : "Unable to load schedule"
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-16 w-72 animate-pulse rounded-2xl bg-white/5" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-white/5"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">
          Could not load the airing schedule
        </h1>
        <p className="mt-3 text-sm text-zinc-400">{error}</p>
      </div>
    );
  }

  return <ScheduleClient items={items} nowUnix={nowUnix} />;
}
