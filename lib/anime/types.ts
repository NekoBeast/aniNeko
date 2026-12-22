export interface AnimeTitle {
  romaji?: string | null;
  english?: string | null;
  native?: string | null;
}

export interface EpisodeCounts {
  raw?: number;
  sub?: number;
  dub?: number;
}

export interface NextAiring {
  episodeNumber: number;
  airAt: string;
}

export interface AnimeCard {
  id: string;
  slug: string;
  title: AnimeTitle;
  displayTitle: string;
  coverUrl: string;
  bannerUrl?: string | null;
  backdropUrl?: string | null;
  logoUrl?: string | null;
  coverColor?: string | null;
  format?: string | null;
  status?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  averageScore?: number | null;
  malScore?: number | null;
  episodeCount?: number | null;
  episodeCounts?: EpisodeCounts;
  durationMinutes?: number | null;
  genres?: string[];
  description?: string | null;
  studios?: string[];
  trailerYoutubeId?: string | null;
  nextAiring?: NextAiring | null;
  externalIds?: Record<string, string[]>;
  latestEpisode?: number | null;
}

export interface HomeRail {
  id: string;
  title: string;
  items: AnimeCard[];
}

export interface HomeFeed {
  hero: AnimeCard[];
  nowSub: AnimeCard[];
  nowDub: AnimeCard[];
  rails: HomeRail[];
  airing: AnimeCard[];
  upcoming: AnimeCard[];
  fetchedAt: string;
}

export interface SearchFilters {
  q?: string;
  cursor?: string;
  sort?: string;
  format?: string;
  status?: string;
  season?: string;
  genres?: string;
  tracks?: string;
  yearFrom?: string;
  yearTo?: string;
}

export interface SearchResponse {
  items: AnimeCard[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface EpisodeInfo {
  id: string;
  number: number;
  title?: string | null;
  image?: string | null;
  airDate?: string | null;
  duration?: number | null;
  description?: string | null;
  filler?: boolean;
}

export interface StreamSource {
  url: string;
  format: string;
  quality?: string | null;
  resolution?: string | null;
  codec?: string | null;
}

export interface ServerOption {
  server: string;
  headers?: Record<string, string>;
  streams: StreamSource[];
}

export interface SubtitleTrack {
  language: string;
  label: string;
  file: string;
  format?: string;
  default?: boolean;
}

export interface SkipTime {
  kind: "intro" | "outro" | string;
  start: number;
  end: number;
}

export interface ProviderTrack {
  provider: string;
  skipTimes: SkipTime[];
  subtitles: SubtitleTrack[];
  servers: ServerOption[];
}

export interface TrackGroup {
  track: "ssub" | "sub" | "dub" | string;
  providers: ProviderTrack[];
}

export interface WatchPayload {
  media: AnimeCard;
  episodes: EpisodeInfo[];
  currentEpisode: EpisodeInfo | null;
  prevEpisode: EpisodeInfo | null;
  nextEpisode: EpisodeInfo | null;
  episodeNumber: number;
  tracks: TrackGroup[];
  seasons: AnimeCard[];
  related: AnimeCard[];
  recommendations: AnimeCard[];
}

export interface ScheduleItem {
  id: number;
  airingAt: number;
  episode: number;
  anilistId: number;
  title: string;
  nativeTitle?: string | null;
  coverUrl: string;
  format?: string | null;
  episodes?: number | null;
  averageScore?: number | null;
  genres: string[];
}
