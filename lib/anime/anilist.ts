import { fetchSearch } from "./miruro";
import type { ScheduleItem } from "./types";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const SCHEDULE_QUERY = `
query ($airingAtGreater: Int, $airingAtLesser: Int, $page: Int) {
  Page(page: $page, perPage: 50) {
    pageInfo {
      hasNextPage
    }
    airingSchedules(airingAt_greater: $airingAtGreater, airingAt_lesser: $airingAtLesser, sort: TIME) {
      id
      airingAt
      episode
      media {
        id
        isAdult
        format
        episodes
        averageScore
        genres
        title {
          romaji
          english
          native
        }
        coverImage {
          large
          extraLarge
        }
      }
    }
  }
}
`;

interface AniListScheduleResponse {
  data?: {
    Page?: {
      pageInfo?: { hasNextPage?: boolean };
      airingSchedules?: Array<{
        id: number;
        airingAt: number;
        episode: number;
        media?: {
          id: number;
          isAdult?: boolean;
          format?: string | null;
          episodes?: number | null;
          averageScore?: number | null;
          genres?: string[];
          title?: {
            romaji?: string | null;
            english?: string | null;
            native?: string | null;
          };
          coverImage?: {
            large?: string | null;
            extraLarge?: string | null;
          };
        };
      }>;
    };
  };
}

export async function fetchWeeklySchedule(): Promise<{
  items: ScheduleItem[];
  fetchedAtUnix: number;
}> {
  const nowSec = Math.floor(Date.now() / 1000);
  // Start of today UTC-ish minus 1 day to +6 days for a full 7-day rolling window
  const startSec = nowSec - 86400;
  const endSec = nowSec + 6 * 86400;

  const items: ScheduleItem[] = [];

  for (let page = 1; page <= 2; page += 1) {
    const res = await fetch(ANILIST_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: SCHEDULE_QUERY,
        variables: {
          airingAtGreater: startSec,
          airingAtLesser: endSec,
          page,
        },
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`AniList HTTP ${res.status}`);
    }

    const json = (await res.json()) as AniListScheduleResponse;
    const schedules = json.data?.Page?.airingSchedules ?? [];

    for (const s of schedules) {
      if (!s.media || s.media.isAdult) continue;
      items.push({
        id: s.id,
        airingAt: s.airingAt,
        episode: s.episode,
        anilistId: s.media.id,
        title:
          s.media.title?.english ||
          s.media.title?.romaji ||
          s.media.title?.native ||
          "Untitled Anime",
        nativeTitle: s.media.title?.native ?? null,
        coverUrl:
          s.media.coverImage?.extraLarge || s.media.coverImage?.large || "",
        format: s.media.format ?? null,
        episodes: s.media.episodes ?? null,
        averageScore: s.media.averageScore ?? null,
        genres: s.media.genres ?? [],
      });
    }

    if (!json.data?.Page?.pageInfo?.hasNextPage) break;
  }

  return { items, fetchedAtUnix: nowSec };
}

/**
 * Resolves an AniList ID + title from the schedule into a playable miruro ID.
 */
export async function resolveAnimeIdByTitle(
  title: string,
  anilistId?: number
): Promise<string | null> {
  const search = await fetchSearch({ q: title });
  if (search.items.length === 0) return null;

  if (anilistId) {
    const exact = search.items.find((item) =>
      item.externalIds?.anilist?.includes(String(anilistId))
    );
    if (exact) return exact.id;
  }

  return search.items[0].id;
}
