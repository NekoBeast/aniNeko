import { parseSvelteKitNdjson } from "./devalue";
import type {
  AnimeCard,
  EpisodeInfo,
  HomeFeed,
  SearchFilters,
  SearchResponse,
  TrackGroup,
  WatchPayload,
} from "./types";

const DEFAULT_UPSTREAM_BASE = "https://miruro.cx";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export function getUpstreamBase(): string {
  const envBase = process.env.ANINEKO_UPSTREAM_BASE?.trim();
  return (envBase || DEFAULT_UPSTREAM_BASE).replace(/\/+$/, "");
}

export function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "anime";
}

function asString(val: unknown): string | null {
  return typeof val === "string" && val.length > 0 ? val : null;
}

function asNumber(val: unknown): number | null {
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

export function normalizeAnimeCard(raw: unknown): AnimeCard | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = asString(r.id) ?? asString(r.animeId);
  if (!id) return null;

  const titleObj = (r.title as Record<string, unknown>) || {};
  const english = asString(titleObj.english);
  const romaji = asString(titleObj.romaji);
  const native = asString(titleObj.native);
  const displayTitle = english || romaji || native || "Untitled Anime";

  const coverUrl =
    asString(r.coverUrl) ??
    asString(r.cover_url) ??
    asString(r.poster) ??
    "";

  const nextAiringRaw = (r.nextAiring ?? r.next_airing) as
    | Record<string, unknown>
    | null
    | undefined;

  const epCountsRaw = (r.episodeCounts ?? r.episode_counts) as
    | Record<string, unknown>
    | undefined;

  return {
    id,
    slug: slugifyTitle(romaji || english || "anime"),
    title: { english, romaji, native },
    displayTitle,
    coverUrl,
    bannerUrl: asString(r.bannerUrl) ?? asString(r.banner_url),
    backdropUrl:
      asString(r.backdropUrl) ??
      asString(r.backgroundUrl) ??
      asString(r.background_url),
    logoUrl: asString(r.logoUrl) ?? asString(r.logo_url),
    coverColor: asString(r.coverColor) ?? asString(r.cover_color),
    format: asString(r.format),
    status: asString(r.status),
    season: asString(r.season),
    seasonYear: asNumber(r.seasonYear) ?? asNumber(r.season_year),
    averageScore: asNumber(r.averageScore) ?? asNumber(r.average_score),
    malScore: asNumber(r.malScore) ?? asNumber(r.mal_score),
    episodeCount: asNumber(r.episodeCount) ?? asNumber(r.episode_count),
    episodeCounts: epCountsRaw
      ? {
          raw: asNumber(epCountsRaw.raw) ?? undefined,
          sub: asNumber(epCountsRaw.sub) ?? undefined,
          dub: asNumber(epCountsRaw.dub) ?? undefined,
        }
      : undefined,
    durationMinutes:
      asNumber(r.durationMinutes) ?? asNumber(r.episode_duration_minutes),
    genres: Array.isArray(r.genres)
      ? r.genres.filter((g): g is string => typeof g === "string")
      : [],
    description: asString(r.description),
    studios: Array.isArray(r.studios)
      ? r.studios.filter((s): s is string => typeof s === "string")
      : [],
    trailerYoutubeId:
      asString(r.trailerYoutubeId) ?? asString(r.trailer_youtube_id),
    nextAiring:
      nextAiringRaw &&
      typeof nextAiringRaw.episode_number === "number" &&
      typeof nextAiringRaw.air_at === "string"
        ? {
            episodeNumber: nextAiringRaw.episode_number,
            airAt: nextAiringRaw.air_at,
          }
        : null,
    externalIds: (r.externalIds ?? r.external_ids) as
      | Record<string, string[]>
      | undefined,
    latestEpisode: asNumber(r.episode),
  };
}

function normalizeCardList(list: unknown): AnimeCard[] {
  if (!Array.isArray(list)) return [];
  const out: AnimeCard[] = [];
  for (const item of list) {
    const card = normalizeAnimeCard(item);
    if (card) out.push(card);
  }
  return out;
}

async function fetchUpstreamNdjson(pathWithQuery: string) {
  const base = getUpstreamBase();
  let currentPath = pathWithQuery;

  for (let hop = 0; hop < 3; hop += 1) {
    const url = currentPath.startsWith("http")
      ? currentPath
      : `${base}${currentPath.startsWith("/") ? "" : "/"}${currentPath}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "application/json, text/plain, */*",
      },
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status} for ${url}`);
    }

    const text = await res.text();
    if (text.includes("<title>Just a moment")) {
      throw new Error("Upstream blocked by anti-bot challenge");
    }

    const parsed = parseSvelteKitNdjson(text);
    if (parsed.redirectLocation) {
      const locUrl = new URL(parsed.redirectLocation, base);
      const cleanPath = `${locUrl.pathname.replace(/\/$/, "")}/__data.json${locUrl.search}`;
      currentPath = cleanPath;
      continue;
    }

    return parsed;
  }

  throw new Error("Too many upstream redirects");
}

export async function fetchHomeFeed(): Promise<HomeFeed> {
  const [{ root, chunks }, trendingSearch, topRatedSearch] = await Promise.all([
    fetchUpstreamNdjson("/__data.json"),
    fetchSearch({ sort: "POPULARITY_DESC" }).catch(() => ({
      items: [],
      nextCursor: null,
      hasMore: false,
    })),
    fetchSearch({ sort: "SCORE_DESC" }).catch(() => ({
      items: [],
      nextCursor: null,
      hasMore: false,
    })),
  ]);

  const hero = normalizeCardList(root.hero);

  const chunk1 = (chunks["1"] as Record<string, unknown> | undefined) ?? {};
  const chunk2 = (chunks["2"] as Record<string, unknown> | undefined) ?? {};
  const railsPromise = (root.rails as Record<string, unknown> | undefined) ?? {};
  const sidePromise =
    (root.sideLists as Record<string, unknown> | undefined) ?? {};

  const nowSub = normalizeCardList(railsPromise.sub ?? chunk1.sub);
  const nowDub = normalizeCardList(railsPromise.dub ?? chunk1.dub);
  const airing = normalizeCardList(sidePromise.airing ?? chunk2.airing);
  const upcoming = normalizeCardList(sidePromise.upcoming ?? chunk2.upcoming);

  const rails = [
    ...(trendingSearch.items.length > 0
      ? [
          {
            id: "popular",
            title: "Most Popular",
            items: trendingSearch.items.slice(0, 18),
          },
        ]
      : []),
    ...(topRatedSearch.items.length > 0
      ? [
          {
            id: "top-rated",
            title: "Highest Rated",
            items: topRatedSearch.items.slice(0, 18),
          },
        ]
      : []),
    ...(airing.length > 0
      ? [
          {
            id: "top-airing",
            title: "Top Airing Now",
            items: airing.slice(0, 18),
          },
        ]
      : []),
    ...(upcoming.length > 0
      ? [
          {
            id: "upcoming",
            title: "Upcoming Next Season",
            items: upcoming.slice(0, 18),
          },
        ]
      : []),
  ];

  return {
    hero,
    nowSub,
    nowDub,
    rails,
    airing,
    upcoming,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchSearch(
  filters: SearchFilters
): Promise<SearchResponse> {
  const sp = new URLSearchParams();
  if (filters.q) sp.set("q", filters.q);
  if (filters.cursor) sp.set("cursor", filters.cursor);
  if (filters.sort) sp.set("sort", filters.sort);
  if (filters.format) sp.set("format", filters.format);
  if (filters.status) sp.set("status", filters.status);
  if (filters.season) sp.set("season", filters.season);
  if (filters.genres) sp.set("genres", filters.genres);
  if (filters.tracks) sp.set("tracks", filters.tracks);
  if (filters.yearFrom) sp.set("yearFrom", filters.yearFrom);
  if (filters.yearTo) sp.set("yearTo", filters.yearTo);

  const queryStr = sp.toString();
  const path = `/search/__data.json${queryStr ? `?${queryStr}` : ""}`;
  const { root } = await fetchUpstreamNdjson(path);

  return {
    items: normalizeCardList(root.items),
    nextCursor: asString(root.nextCursor),
    hasMore: Boolean(root.hasMore),
  };
}

export async function fetchWatchPayload(
  id: string,
  ep = 1
): Promise<WatchPayload> {
  const safeEp = Number.isFinite(ep) && ep > 0 ? ep : 1;
  const { root, chunks } = await fetchUpstreamNdjson(
    `/watch/${encodeURIComponent(id)}/x/__data.json?ep=${safeEp}`
  );

  const media = normalizeAnimeCard(root.media);
  if (!media) {
    throw new Error(`Anime not found for id "${id}"`);
  }
  if (root.externalIds && !media.externalIds) {
    media.externalIds = root.externalIds as Record<string, string[]>;
  }

  // Locate episodes and tracks from resolved promises or chunks
  const allContainers: Record<string, unknown>[] = [
    root,
    ...(Object.values(chunks).filter(
      (c): c is Record<string, unknown> => Boolean(c) && typeof c === "object" && !Array.isArray(c)
    )),
  ];

  let rawEpisodes: unknown[] = [];
  let currentEpisodeRaw: unknown = null;
  let prevEpisodeRaw: unknown = null;
  let nextEpisodeRaw: unknown = null;
  let rawTracks: unknown[] = [];
  let episodeNumber = safeEp;

  for (const container of allContainers) {
    const epData = (container.episodesData as Record<string, unknown>) ?? container;
    if (Array.isArray(epData.episodes) && rawEpisodes.length === 0) {
      rawEpisodes = epData.episodes;
      currentEpisodeRaw = epData.currentEpisode ?? null;
      prevEpisodeRaw = epData.prevEpisode ?? null;
      nextEpisodeRaw = epData.nextEpisode ?? null;
    }
    const srcData = (container.sourcesData as Record<string, unknown>) ?? container;
    if (Array.isArray(srcData.tracks) && rawTracks.length === 0) {
      rawTracks = srcData.tracks;
      if (typeof srcData.episodeNumber === "number") {
        episodeNumber = srcData.episodeNumber;
      }
    }
  }

  const normalizeEpisode = (raw: unknown): EpisodeInfo | null => {
    if (!raw || typeof raw !== "object") return null;
    const e = raw as Record<string, unknown>;
    const num = typeof e.number === "number" ? e.number : Number(e.id);
    if (!Number.isFinite(num)) return null;
    return {
      id: asString(e.id) ?? String(num),
      number: num,
      title: asString(e.title),
      image: asString(e.image),
      airDate: asString(e.airDate),
      duration: asNumber(e.duration),
      description: asString(e.description),
      filler: Boolean(e.filler),
    };
  };

  const episodes = rawEpisodes
    .map(normalizeEpisode)
    .filter((e): e is EpisodeInfo => e !== null)
    .sort((a, b) => a.number - b.number);

  const currentEpisode =
    normalizeEpisode(currentEpisodeRaw) ??
    episodes.find((e) => e.number === episodeNumber) ??
    episodes[0] ??
    null;

  const prevEpisode = normalizeEpisode(prevEpisodeRaw);
  const nextEpisode = normalizeEpisode(nextEpisodeRaw);

  const tracks: TrackGroup[] = Array.isArray(rawTracks)
    ? rawTracks.map((t) => {
        const tg = t as Record<string, unknown>;
        const providersRaw = Array.isArray(tg.providers) ? tg.providers : [];
        return {
          track: asString(tg.track) ?? "sub",
          providers: providersRaw.map((p) => {
            const prov = p as Record<string, unknown>;
            const serversRaw = Array.isArray(prov.servers) ? prov.servers : [];
            const subtitlesRaw = Array.isArray(prov.subtitles)
              ? prov.subtitles
              : [];
            const skipRaw = Array.isArray(prov.skipTimes) ? prov.skipTimes : [];
            return {
              provider: asString(prov.provider) ?? "default",
              skipTimes: skipRaw
                .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === "object")
                .map((s) => ({
                  kind: asString(s.kind) ?? "intro",
                  start: Number(s.start ?? 0),
                  end: Number(s.end ?? 0),
                })),
              subtitles: subtitlesRaw
                .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === "object")
                .map((s) => ({
                  language: asString(s.language) ?? "en",
                  label: asString(s.label) ?? asString(s.language) ?? "Subtitles",
                  file: asString(s.file) ?? "",
                  format: asString(s.format) ?? "vtt",
                  default: Boolean(s.default),
                }))
                .filter((s) => s.file.length > 0),
              servers: serversRaw
                .filter((sv): sv is Record<string, unknown> => Boolean(sv) && typeof sv === "object")
                .map((sv) => ({
                  server: asString(sv.server) ?? "server",
                  headers: (sv.headers as Record<string, string>) ?? undefined,
                  streams: (Array.isArray(sv.streams) ? sv.streams : [])
                    .filter((st): st is Record<string, unknown> => Boolean(st) && typeof st === "object")
                    .map((st) => ({
                      url: asString(st.url) ?? "",
                      format: asString(st.format) ?? "hls",
                      quality: asString(st.quality),
                      resolution: asString(st.resolution),
                      codec: asString(st.codec),
                    }))
                    .filter((st) => st.url.length > 0),
                }))
                .filter((sv) => sv.streams.length > 0),
            };
          }),
        };
      })
    : [];

  // Seasons, related, recommendations may be in root promises or chunks 1,2,3
  const seasons = normalizeCardList(
    Array.isArray(root.seasonsData) ? root.seasonsData : chunks["1"]
  );
  const related = normalizeCardList(
    Array.isArray(root.relatedData) ? root.relatedData : chunks["2"]
  );
  const recommendations = normalizeCardList(
    Array.isArray(root.recommendationsData)
      ? root.recommendationsData
      : chunks["3"]
  );

  return {
    media,
    episodes,
    currentEpisode,
    prevEpisode,
    nextEpisode,
    episodeNumber,
    tracks,
    seasons,
    related,
    recommendations,
  };
}
