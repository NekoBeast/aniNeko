import type {
  AnimeCard,
  HomeFeed,
  ScheduleItem,
  SearchFilters,
  SearchResponse,
} from "./types";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const ANIME_FIELDS = `
  id
  title { romaji english native }
  coverImage { large extraLarge }
  bannerImage
  format
  status
  season
  seasonYear
  averageScore
  episodes
  duration
  genres
  description
  studios { nodes { name } }
`;

const SEARCH_QUERY = `
query (
  $page: Int
  $search: String
  $sort: [MediaSort]
  $format: MediaFormat
  $status: MediaStatus
  $genres: [String]
) {
  Page(page: $page, perPage: 24) {
    pageInfo { hasNextPage currentPage }
    media(
      type: ANIME
      search: $search
      sort: $sort
      format: $format
      status: $status
      genre_in: $genres
    ) {
      ${ANIME_FIELDS}
    }
  }
}
`;

const DETAIL_QUERY = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    ${ANIME_FIELDS}
  }
}
`;

const HOME_QUERY = `
query {
  trending: Page(page: 1, perPage: 20) {
    media(type: ANIME, sort: TRENDING_DESC) { ${ANIME_FIELDS} }
  }
  popular: Page(page: 1, perPage: 20) {
    media(type: ANIME, sort: POPULARITY_DESC) { ${ANIME_FIELDS} }
  }
  topRated: Page(page: 1, perPage: 20) {
    media(type: ANIME, sort: SCORE_DESC) { ${ANIME_FIELDS} }
  }
  airing: Page(page: 1, perPage: 20) {
    media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) { ${ANIME_FIELDS} }
  }
  upcoming: Page(page: 1, perPage: 20) {
    media(type: ANIME, status: NOT_YET_RELEASED, sort: POPULARITY_DESC) { ${ANIME_FIELDS} }
  }
}
`;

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

interface AniListTitle {
  romaji?: string | null;
  english?: string | null;
  native?: string | null;
}

interface AniListMedia {
  id: number;
  title?: AniListTitle;
  coverImage?: { large?: string | null; extraLarge?: string | null };
  bannerImage?: string | null;
  format?: string | null;
  status?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  averageScore?: number | null;
  episodes?: number | null;
  duration?: number | null;
  genres?: string[];
  description?: string | null;
  studios?: { nodes?: Array<{ name: string }> };
}

interface AniListPage<T> {
  pageInfo?: { hasNextPage?: boolean; currentPage?: number };
  media?: T[];
}

interface AniListScheduleResponse {
  Page?: {
    pageInfo?: { hasNextPage?: boolean };
    airingSchedules?: Array<{
      id: number;
      airingAt: number;
      episode: number;
      media?: AniListMedia & { isAdult?: boolean };
    }>;
  };
}

async function queryAniList<T>(
  query: string,
  variables?: Record<string, unknown>,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(10000)])
      : AbortSignal.timeout(10000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`AniList HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data?: T; errors?: unknown[] };
  if (!json.data || json.errors?.length) {
    throw new Error("AniList returned an invalid response");
  }
  return json.data;
}

function toAnimeCard(media: AniListMedia): AnimeCard {
  const title = media.title ?? {};
  const displayTitle =
    title.english || title.romaji || title.native || "Untitled Anime";

  return {
    id: String(media.id),
    slug:
      displayTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "anime",
    title,
    displayTitle,
    coverUrl: media.coverImage?.extraLarge || media.coverImage?.large || "",
    bannerUrl: media.bannerImage,
    format: media.format,
    status: media.status,
    season: media.season,
    seasonYear: media.seasonYear,
    averageScore: media.averageScore,
    episodeCount: media.episodes,
    durationMinutes: media.duration,
    genres: media.genres ?? [],
    description: media.description,
    studios: media.studios?.nodes?.map((studio) => studio.name) ?? [],
    externalIds: { anilist: [String(media.id)] },
  };
}

export async function fetchAnimeSearch(
  filters: SearchFilters,
  signal?: AbortSignal
): Promise<SearchResponse> {
  const parsedPage = Number.parseInt(filters.cursor ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const genres = filters.genres
    ?.split(",")
    .map((genre) => genre.trim())
    .filter(Boolean);

  const data = await queryAniList<{ Page?: AniListPage<AniListMedia> }>(
    SEARCH_QUERY,
    {
      page,
      search: filters.q || undefined,
      sort: filters.sort ? [filters.sort] : ["POPULARITY_DESC"],
      format: filters.format || undefined,
      status: filters.status || undefined,
      genres: genres?.length ? genres : undefined,
    },
    signal
  );
  const result = data.Page;

  return {
    items: (result?.media ?? []).map(toAnimeCard),
    nextCursor: result?.pageInfo?.hasNextPage ? String(page + 1) : null,
    hasMore: Boolean(result?.pageInfo?.hasNextPage),
  };
}

export async function fetchAnimeById(
  id: string,
  signal?: AbortSignal
): Promise<AnimeCard | null> {
  const mediaId = Number(id);
  if (!Number.isSafeInteger(mediaId) || mediaId <= 0) return null;

  const data = await queryAniList<{ Media?: AniListMedia | null }>(
    DETAIL_QUERY,
    { id: mediaId },
    signal
  );
  return data.Media ? toAnimeCard(data.Media) : null;
}

export async function fetchHomeFeed(signal?: AbortSignal): Promise<HomeFeed> {
  const data = await queryAniList<{
    trending?: AniListPage<AniListMedia>;
    popular?: AniListPage<AniListMedia>;
    topRated?: AniListPage<AniListMedia>;
    airing?: AniListPage<AniListMedia>;
    upcoming?: AniListPage<AniListMedia>;
  }>(HOME_QUERY, undefined, signal);

  const trending = (data.trending?.media ?? []).map(toAnimeCard);
  const popular = (data.popular?.media ?? []).map(toAnimeCard);
  const topRated = (data.topRated?.media ?? []).map(toAnimeCard);
  const airing = (data.airing?.media ?? []).map(toAnimeCard);
  const upcoming = (data.upcoming?.media ?? []).map(toAnimeCard);

  return {
    hero: trending.slice(0, 5),
    nowSub: [],
    nowDub: [],
    rails: [
      { id: "popular", title: "Most Popular", items: popular },
      { id: "top-rated", title: "Highest Rated", items: topRated },
      { id: "top-airing", title: "Top Airing Now", items: airing },
      { id: "upcoming", title: "Upcoming", items: upcoming },
    ],
    airing,
    upcoming,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchWeeklySchedule(
  signal?: AbortSignal
): Promise<{
  items: ScheduleItem[];
  fetchedAtUnix: number;
}> {
  const nowSec = Math.floor(Date.now() / 1000);
  const items: ScheduleItem[] = [];

  for (let page = 1; page <= 2; page += 1) {
    const data = await queryAniList<AniListScheduleResponse>(
      SCHEDULE_QUERY,
      {
        airingAtGreater: nowSec - 86400,
        airingAtLesser: nowSec + 6 * 86400,
        page,
      },
      signal
    );
    const result = data.Page;

    for (const schedule of result?.airingSchedules ?? []) {
      const media = schedule.media;
      if (!media || media.isAdult) continue;

      items.push({
        id: schedule.id,
        airingAt: schedule.airingAt,
        episode: schedule.episode,
        anilistId: media.id,
        title:
          media.title?.english ||
          media.title?.romaji ||
          media.title?.native ||
          "Untitled Anime",
        nativeTitle: media.title?.native ?? null,
        coverUrl: media.coverImage?.extraLarge || media.coverImage?.large || "",
        format: media.format ?? null,
        episodes: media.episodes ?? null,
        averageScore: media.averageScore ?? null,
        genres: media.genres ?? [],
      });
    }

    if (!result?.pageInfo?.hasNextPage) break;
  }

  return { items, fetchedAtUnix: nowSec };
}
