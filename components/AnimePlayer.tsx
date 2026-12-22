"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import {
  AlertTriangle,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Maximize2,
  Minimize2,
  RefreshCw,
  Server,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  ProviderTrack,
  ServerOption,
  SkipTime,
  SubtitleTrack,
  TrackGroup,
} from "@/lib/anime/types";
import {
  getAnimeProgress,
  getPlayerPrefs,
  savePlayerPrefs,
  saveWatchProgress,
} from "@/lib/storage";

interface FlattenedServer {
  track: string;
  provider: string;
  server: ServerOption;
  subtitles: SubtitleTrack[];
  skipTimes: SkipTime[];
}

const TRACK_LABELS: Record<string, string> = {
  ssub: "SoftSub",
  sub: "HardSub",
  dub: "Dub",
};

function buildProxiedStreamUrl(
  url: string,
  headers?: Record<string, string>
): string {
  const sp = new URLSearchParams({ url });
  if (headers?.Referer) sp.set("ref", headers.Referer);
  if (headers?.Origin) sp.set("org", headers.Origin);
  return `/api/proxy/hls?${sp.toString()}`;
}

function buildProxiedSubUrl(
  url: string,
  headers?: Record<string, string>
): string {
  const sp = new URLSearchParams({ url });
  if (headers?.Referer) sp.set("ref", headers.Referer);
  if (headers?.Origin) sp.set("org", headers.Origin);
  return `/api/proxy/subtitle?${sp.toString()}`;
}

export function AnimePlayer({
  animeId,
  animeTitle,
  coverUrl,
  episodeNumber,
  episodeTitle,
  tracks,
  hasPrev,
  hasNext,
  theaterMode,
  onToggleTheater,
  onNavigateEpisode,
}: {
  animeId: string;
  animeTitle: string;
  coverUrl: string;
  episodeNumber: number;
  episodeTitle?: string | null;
  tracks: TrackGroup[];
  hasPrev: boolean;
  hasNext: boolean;
  theaterMode: boolean;
  onToggleTheater: () => void;
  onNavigateEpisode: (delta: -1 | 1) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastSavedAtRef = useRef<number>(0);
  const playbackRateRef = useRef<number>(1);

  const availableTrackGroups = useMemo(
    () =>
      tracks.filter((t) =>
        t.providers.some((p) => p.servers.some((s) => s.streams.length > 0))
      ),
    [tracks]
  );

  const [selectedTrack, setSelectedTrack] = useState<string>(
    () => availableTrackGroups[0]?.track ?? "ssub"
  );

  const effectiveTrack = useMemo(() => {
    if (availableTrackGroups.some((t) => t.track === selectedTrack)) {
      return selectedTrack;
    }
    return availableTrackGroups[0]?.track ?? "ssub";
  }, [availableTrackGroups, selectedTrack]);

  const flattenedServers = useMemo<FlattenedServer[]>(() => {
    const group =
      availableTrackGroups.find((t) => t.track === effectiveTrack) ??
      availableTrackGroups[0];
    if (!group) return [];
    const list: FlattenedServer[] = [];
    for (const prov of group.providers as ProviderTrack[]) {
      for (const srv of prov.servers) {
        if (srv.streams.length > 0) {
          list.push({
            track: group.track,
            provider: prov.provider,
            server: srv,
            subtitles: prov.subtitles ?? [],
            skipTimes: prov.skipTimes ?? [],
          });
        }
      }
    }
    return list;
  }, [availableTrackGroups, effectiveTrack]);

  const [serverIndex, setServerIndex] = useState(0);
  const [levels, setLevels] = useState<{ index: number; label: string }[]>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [selectedSubLang, setSelectedSubLang] = useState<string>("auto");
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [autoNext, setAutoNext] = useState<boolean>(true);
  const [autoSkipIntro, setAutoSkipIntro] = useState<boolean>(false);
  const [activeSkip, setActiveSkip] = useState<SkipTime | null>(null);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoadingStream, setIsLoadingStream] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  // Hydrate saved player preferences once on mount via scheduled callback
  useEffect(() => {
    const timer = setTimeout(() => {
      const prefs = getPlayerPrefs();
      setAutoNext(prefs.autoNext);
      setAutoSkipIntro(prefs.autoSkipIntro);
      if (availableTrackGroups.some((t) => t.track === prefs.preferredTrack)) {
        setSelectedTrack(prefs.preferredTrack);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [availableTrackGroups]);

  const activeServer = flattenedServers[serverIndex] ?? flattenedServers[0];
  const primaryStream = activeServer?.server.streams[0];

  const proxiedStreamUrl = useMemo(() => {
    if (!primaryStream) return null;
    return buildProxiedStreamUrl(
      primaryStream.url,
      activeServer?.server.headers
    );
  }, [primaryStream, activeServer]);

  const subtitleItems = useMemo(() => {
    if (!activeServer) return [];
    return activeServer.subtitles.map((sub, idx) => ({
      ...sub,
      key: `${sub.language}-${idx}`,
      proxiedUrl: buildProxiedSubUrl(sub.file, activeServer.server.headers),
    }));
  }, [activeServer]);

  const tryFallbackServer = useCallback(() => {
    setServerIndex((prev) => {
      if (prev + 1 < flattenedServers.length) {
        setErrorMsg(null);
        return prev + 1;
      }
      setErrorMsg(
        "Stream failed to load on this server. Please pick another server or track below."
      );
      setIsLoadingStream(false);
      return prev;
    });
  }, [flattenedServers.length]);

  // Initialize HLS or native video source
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !proxiedStreamUrl || !primaryStream) {
      return;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const saved = getAnimeProgress(animeId, episodeNumber);
    let restoredTime = false;

    const handleLoadStart = () => {
      setIsLoadingStream(true);
      setErrorMsg(null);
    };

    const handleLoadedMetadata = () => {
      setIsLoadingStream(false);
      if (
        !restoredTime &&
        saved &&
        saved.currentTime > 5 &&
        video.duration > 30 &&
        saved.currentTime < video.duration - 20
      ) {
        video.currentTime = saved.currentTime;
        restoredTime = true;
      }
      video.playbackRate = playbackRateRef.current;
    };

    video.addEventListener("loadstart", handleLoadStart);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    const isHls =
      primaryStream.format === "hls" || primaryStream.url.includes(".m3u8");

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        maxBufferLength: 30,
      });
      hlsRef.current = hls;
      hls.loadSource(proxiedStreamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        setIsLoadingStream(false);
        setCurrentLevel(-1);
        const parsedLevels = data.levels.map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
        }));
        setLevels(parsedLevels);
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
          return;
        }
        hls.destroy();
        tryFallbackServer();
      });
    } else {
      video.src = proxiedStreamUrl;
    }

    return () => {
      video.removeEventListener("loadstart", handleLoadStart);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [
    animeId,
    episodeNumber,
    proxiedStreamUrl,
    primaryStream,
    tryFallbackServer,
  ]);

  // Apply playback rate
  useEffect(() => {
    playbackRateRef.current = playbackRate;
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Manage active VTT subtitle track
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const applySubtitles = () => {
      const tracksList = video.textTracks;
      if (!tracksList || tracksList.length === 0) return;

      let chosenIndex = -1;
      if (selectedSubLang === "off") {
        chosenIndex = -1;
      } else if (selectedSubLang === "auto") {
        chosenIndex = subtitleItems.findIndex(
          (s) =>
            s.default ||
            s.language.toLowerCase().startsWith("en") ||
            s.label.toLowerCase().includes("english")
        );
        if (chosenIndex === -1 && subtitleItems.length > 0) {
          chosenIndex = 0;
        }
      } else {
        chosenIndex = subtitleItems.findIndex(
          (s) => s.key === selectedSubLang
        );
      }

      for (let i = 0; i < tracksList.length; i += 1) {
        tracksList[i].mode = i === chosenIndex ? "showing" : "disabled";
      }
    };

    const timer = setTimeout(applySubtitles, 150);
    return () => clearTimeout(timer);
  }, [subtitleItems, selectedSubLang]);

  // Time update: progress save + skip intro/outro detection
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const current = video.currentTime;
    const duration = video.duration || 0;

    const skipList = activeServer?.skipTimes ?? [];
    const matched =
      skipList.find((s) => current >= s.start && current < s.end - 0.5) ?? null;
    setActiveSkip(matched);

    if (matched && matched.kind === "intro" && autoSkipIntro) {
      video.currentTime = matched.end;
      setActiveSkip(null);
      return;
    }

    const now = Date.now();
    if (now - lastSavedAtRef.current > 5000 && current > 2) {
      lastSavedAtRef.current = now;
      saveWatchProgress({
        animeId,
        title: animeTitle,
        coverUrl,
        episode: episodeNumber,
        episodeTitle,
        currentTime: current,
        duration,
        updatedAt: now,
      });
    }
  };

  const handlePause = () => {
    const video = videoRef.current;
    if (!video || video.currentTime < 2) return;
    saveWatchProgress({
      animeId,
      title: animeTitle,
      coverUrl,
      episode: episodeNumber,
      episodeTitle,
      currentTime: video.currentTime,
      duration: video.duration || 0,
      updatedAt: Date.now(),
    });
  };

  // Auto-next countdown when episode finishes
  useEffect(() => {
    if (nextCountdown === null) return;
    const timer = setTimeout(() => {
      if (nextCountdown <= 1) {
        setNextCountdown(null);
        onNavigateEpisode(1);
      } else {
        setNextCountdown((prev) => (prev !== null ? prev - 1 : null));
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [nextCountdown, onNavigateEpisode]);

  const handleEnded = () => {
    if (hasNext && autoNext) {
      setNextCountdown(5);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const video = videoRef.current;
      if (!video) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          if (video.paused) void video.play();
          else video.pause();
          break;
        case "f":
          e.preventDefault();
          if (document.fullscreenElement) void document.exitFullscreen();
          else void video.requestFullscreen?.();
          break;
        case "m":
          e.preventDefault();
          video.muted = !video.muted;
          setMuted(video.muted);
          break;
        case "arrowleft":
        case "j":
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case "arrowright":
        case "l":
          e.preventDefault();
          video.currentTime = Math.min(
            video.duration || video.currentTime + 10,
            video.currentTime + 10
          );
          break;
        case "n":
          if (hasNext) onNavigateEpisode(1);
          break;
        case "s":
          if (activeSkip) {
            video.currentTime = activeSkip.end;
            setActiveSkip(null);
          }
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSkip, hasNext, onNavigateEpisode]);

  const handleQualityChange = (lvlIndex: number) => {
    setCurrentLevel(lvlIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = lvlIndex;
    }
  };

  const handleSelectTrack = (track: string) => {
    setSelectedTrack(track);
    setServerIndex(0);
    setErrorMsg(null);
    setLevels([]);
    if (track === "ssub" || track === "sub" || track === "dub") {
      savePlayerPrefs({ preferredTrack: track });
    }
  };

  const handleSelectServer = (idx: number) => {
    setServerIndex(idx);
    setErrorMsg(null);
    setLevels([]);
  };

  return (
    <div className="space-y-4">
      {/* Video Container */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
        {proxiedStreamUrl ? (
          <video
            ref={videoRef}
            controls
            playsInline
            crossOrigin="anonymous"
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePause}
            onEnded={handleEnded}
            onCanPlay={() => setIsLoadingStream(false)}
            onError={() => {
              if (!hlsRef.current) tryFallbackServer();
            }}
            className="h-full w-full bg-black focus:outline-none"
          >
            {subtitleItems.map((sub) => (
              <track
                key={sub.key}
                kind="subtitles"
                src={sub.proxiedUrl}
                srcLang={sub.language}
                label={sub.label}
              />
            ))}
          </video>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-zinc-400">
            <AlertTriangle className="h-10 w-10 text-amber-400" />
            <p className="text-sm font-medium text-white">
              No playable stream was returned for Episode {episodeNumber} yet.
            </p>
            <p className="text-xs text-zinc-400">
              Try switching Sub/Dub track or another episode.
            </p>
          </div>
        )}

        {/* Loading indicator */}
        {isLoadingStream && proxiedStreamUrl && !errorMsg && (
          <div className="pointer-events-none absolute left-4 top-4 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md">
            Loading stream ({activeServer?.server.server})...
          </div>
        )}

        {/* Error overlay */}
        {errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90 p-6 text-center backdrop-blur-sm">
            <AlertTriangle className="h-9 w-9 text-[#ff7a18]" />
            <p className="max-w-md text-sm text-zinc-200">{errorMsg}</p>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setServerIndex((prev) =>
                  prev + 1 < flattenedServers.length ? prev + 1 : 0
                );
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ff7a18] px-4 py-2 text-xs font-bold text-black"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry / Switch Server
            </button>
          </div>
        )}

        {/* Skip Intro / Outro floating button */}
        {activeSkip && (
          <button
            type="button"
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.currentTime = activeSkip.end;
                setActiveSkip(null);
              }
            }}
            className="absolute bottom-16 right-4 z-20 inline-flex items-center gap-2 rounded-xl border border-zinc-600 bg-black/90 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:border-[#ff7a18] hover:bg-[#ff7a18] hover:text-black"
          >
            <FastForward className="h-3.5 w-3.5" />
            Skip {activeSkip.kind === "outro" ? "Outro" : "Intro"} (S)
          </button>
        )}

        {/* Auto-Next Countdown overlay */}
        {nextCountdown !== null && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/85 backdrop-blur-sm">
            <p className="text-sm font-semibold text-zinc-300">
              Playing Episode {episodeNumber + 1} in{" "}
              <span className="font-mono text-lg text-[#ff7a18]">
                {nextCountdown}s
              </span>
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setNextCountdown(null);
                  onNavigateEpisode(1);
                }}
                className="rounded-xl bg-[#ff7a18] px-5 py-2 text-xs font-bold text-black"
              >
                Play Now
              </button>
              <button
                type="button"
                onClick={() => setNextCountdown(null)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Server Deck */}
      <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#101013] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => onNavigateEpisode(-1)}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-[#070709] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-900 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev Ep
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => onNavigateEpisode(1)}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-[#070709] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-900 disabled:opacity-40"
            >
              Next Ep
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {levels.length > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#070709] px-2.5 py-1 text-xs">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff7a18]" />
                <select
                  value={currentLevel}
                  onChange={(e) => handleQualityChange(Number(e.target.value))}
                  aria-label="Video quality"
                  className="bg-transparent text-zinc-200 focus:outline-none"
                >
                  <option value={-1} className="bg-[#101013]">
                    Auto Quality
                  </option>
                  {levels.map((lvl) => (
                    <option
                      key={lvl.index}
                      value={lvl.index}
                      className="bg-[#101013]"
                    >
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {subtitleItems.length > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#070709] px-2.5 py-1 text-xs">
                <Captions className="h-3.5 w-3.5 text-[#ff7a18]" />
                <select
                  value={selectedSubLang}
                  onChange={(e) => setSelectedSubLang(e.target.value)}
                  aria-label="Subtitle track"
                  className="max-w-[150px] bg-transparent text-zinc-200 focus:outline-none"
                >
                  <option value="auto" className="bg-[#101013]">
                    Subtitles: Auto (EN)
                  </option>
                  <option value="off" className="bg-[#101013]">
                    Subtitles: Off
                  </option>
                  {subtitleItems.map((sub) => (
                    <option
                      key={sub.key}
                      value={sub.key}
                      className="bg-[#101013]"
                    >
                      {sub.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <select
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value))}
              aria-label="Playback speed"
              className="rounded-xl border border-zinc-800 bg-[#070709] px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                <option key={rate} value={rate} className="bg-[#101013]">
                  {rate}x
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                const next = !autoNext;
                setAutoNext(next);
                savePlayerPrefs({ autoNext: next });
              }}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                autoNext
                  ? "border-[#ff7a18]/50 bg-[#ff7a18]/15 text-[#ff9f43]"
                  : "border-zinc-800 bg-[#070709] text-zinc-400"
              }`}
            >
              {autoNext && <Check className="h-3 w-3" />}
              Auto-Next
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !autoSkipIntro;
                setAutoSkipIntro(next);
                savePlayerPrefs({ autoSkipIntro: next });
              }}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                autoSkipIntro
                  ? "border-[#ff7a18]/50 bg-[#ff7a18]/15 text-[#ff9f43]"
                  : "border-zinc-800 bg-[#070709] text-zinc-400"
              }`}
            >
              {autoSkipIntro && <Check className="h-3 w-3" />}
              Auto-Skip
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.muted = !videoRef.current.muted;
                  setMuted(videoRef.current.muted);
                }
              }}
              aria-label={muted ? "Unmute" : "Mute"}
              className="rounded-xl border border-zinc-800 bg-[#070709] p-1.5 text-zinc-300 hover:text-white"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheater}
              aria-label="Toggle theater mode"
              className="hidden lg:inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-[#070709] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:text-white"
            >
              {theaterMode ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              Theater
            </button>
          </div>
        </div>

        {/* Audio Track & Server selectors */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Track:
            </span>
            {availableTrackGroups.map((group) => {
              const active = group.track === effectiveTrack;
              return (
                <button
                  key={group.track}
                  type="button"
                  onClick={() => handleSelectTrack(group.track)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase transition ${
                    active
                      ? "bg-[#ff7a18] text-black shadow"
                      : "border border-zinc-800 bg-[#070709] text-zinc-300 hover:text-white"
                  }`}
                >
                  {TRACK_LABELS[group.track] ?? group.track}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 mr-1">
              <Server className="h-3.5 w-3.5" /> Server:
            </span>
            {flattenedServers.map((srv, idx) => {
              const active = idx === serverIndex;
              return (
                <button
                  key={`${srv.provider}-${srv.server.server}-${idx}`}
                  type="button"
                  onClick={() => handleSelectServer(idx)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "border border-[#ff7a18]/60 bg-[#ff7a18]/15 text-[#ff9f43]"
                      : "border border-zinc-800 bg-[#070709] text-zinc-400 hover:text-white"
                  }`}
                >
                  {srv.server.server}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-zinc-500">
          Shortcuts: <kbd className="font-mono text-zinc-300">Space</kbd>{" "}
          Play/Pause · <kbd className="font-mono text-zinc-300">←/→</kbd> ±10s ·{" "}
          <kbd className="font-mono text-zinc-300">F</kbd> Fullscreen ·{" "}
          <kbd className="font-mono text-zinc-300">S</kbd> Skip Intro ·{" "}
          <kbd className="font-mono text-zinc-300">N</kbd> Next Episode
        </p>
      </div>
    </div>
  );
}
