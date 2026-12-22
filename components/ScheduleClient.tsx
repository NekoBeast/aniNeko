"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock, Loader2, Play, Star } from "lucide-react";
import type { ScheduleItem } from "@/lib/anime/types";
import { AnimeImage } from "./AnimeImage";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function formatDayKey(unixSec: number, useUtc: boolean): string {
  const d = new Date(unixSec * 1000);
  const year = useUtc ? d.getUTCFullYear() : d.getFullYear();
  const month = (useUtc ? d.getUTCMonth() : d.getMonth()) + 1;
  const day = useUtc ? d.getUTCDate() : d.getDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(
    2,
    "0"
  )}`;
}

function formatDayLabel(
  dayKey: string,
  useUtc: boolean
): { weekday: string; date: string } {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = useUtc
    ? new Date(Date.UTC(y, (m || 1) - 1, d || 1))
    : new Date(y, (m || 1) - 1, d || 1);
  const opts = useUtc ? { timeZone: "UTC" } : {};
  return {
    weekday: dt.toLocaleDateString(undefined, { weekday: "short", ...opts }),
    date: dt.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      ...opts,
    }),
  };
}

function formatAirTime(unixSec: number, useUtc: boolean): string {
  return new Date(unixSec * 1000).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    ...(useUtc ? { timeZone: "UTC" } : {}),
  });
}

export function ScheduleClient({
  items,
  nowUnix,
}: {
  items: ScheduleItem[];
  nowUnix: number;
}) {
  const router = useRouter();
  const isClient = useIsClient();
  const useUtc = !isClient;
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    for (const item of items) {
      const key = formatDayKey(item.airingAt, useUtc);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [items, useUtc]);

  const todayKey = formatDayKey(nowUnix, useUtc);
  const [selectedDay, setSelectedDay] = useState<string>("");

  const effectiveDay =
    selectedDay && grouped.some(([k]) => k === selectedDay)
      ? selectedDay
      : grouped.find(([k]) => k === todayKey)?.[0] ?? grouped[0]?.[0] ?? "";

  const activeItems =
    grouped.find(([k]) => k === effectiveDay)?.[1] ?? grouped[0]?.[1] ?? [];

  const handleOpenAnime = async (item: ScheduleItem) => {
    if (resolvingId) return;
    setResolvingId(item.id);
    try {
      const res = await fetch(
        `/api/anime/schedule?resolve=${encodeURIComponent(item.title)}&anilistId=${item.anilistId}`
      );
      if (res.ok) {
        const data = (await res.json()) as { id?: string };
        if (data.id) {
          router.push(`/watch/${data.id}?ep=${item.episode}`);
          return;
        }
      }
      router.push(`/browse?q=${encodeURIComponent(item.title)}`);
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ff7a18]">
            <CalendarDays className="h-4 w-4" />
            Live AniList Airing Feed
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Weekly Simulcast Schedule
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Times shown in your local timezone. Click any release to jump
            straight to its player.
          </p>
        </div>
      </div>

      {/* Day selector tabs */}
      {grouped.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {grouped.map(([dayKey, list]) => {
            const label = formatDayLabel(dayKey, useUtc);
            const active = dayKey === effectiveDay;
            const isToday = dayKey === todayKey;
            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => setSelectedDay(dayKey)}
                className={`flex min-w-[106px] flex-col items-center rounded-xl border px-4 py-3 transition ${
                  active
                    ? "border-[#ff7a18] bg-[#ff7a18]/15 text-white shadow-lg shadow-black/40"
                    : "border-zinc-800 bg-[#101013] text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    active ? "text-[#ff9f43]" : ""
                  }`}
                >
                  {isToday ? "Today" : label.weekday}
                </span>
                <span className="mt-0.5 text-sm font-semibold text-zinc-100">
                  {label.date}
                </span>
                <span className="mt-1 rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300">
                  {list.length} eps
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Schedule cards */}
      {activeItems.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#101013] py-16 text-center text-zinc-400">
          No scheduled broadcasts found for this window.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeItems.map((item) => {
            const aired = item.airingAt <= nowUnix;
            const isBusy = resolvingId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => void handleOpenAnime(item)}
                disabled={Boolean(resolvingId)}
                className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#101013] p-3.5 text-left transition hover:border-[#ff7a18]/60 hover:bg-[#16161a] disabled:opacity-70"
              >
                <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-900">
                  <AnimeImage
                    src={item.coverUrl}
                    alt={item.title}
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                        aired
                          ? "border border-[#ff7a18]/35 bg-[#ff7a18]/15 text-[#ff9f43]"
                          : "border border-zinc-700 bg-zinc-900 text-zinc-200"
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      {formatAirTime(item.airingAt, useUtc)}
                    </span>
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs font-bold text-white">
                      EP {item.episode}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-sm font-semibold text-white group-hover:text-[#ff7a18]">
                    {item.title}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    {item.format && <span>{item.format}</span>}
                    {item.averageScore && (
                      <span className="inline-flex items-center gap-0.5 text-zinc-200">
                        <Star className="h-3 w-3 fill-[#ff7a18] text-[#ff7a18]" />
                        {(item.averageScore / 10).toFixed(1)}
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#ff7a18]">
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-[#ff7a18]" />
                      )}
                      {aired ? "Watch" : "Open"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
