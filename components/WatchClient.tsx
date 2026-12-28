"use client";

import React, { useState } from "react";
import Link from "next/link";
import styled from "styled-components";
import {
  Play,
  Bookmark,
  BookmarkCheck,
  Star,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import type { AnimeItem } from "@/lib/anime-data";
import { useWatchlist } from "@/lib/watchlist-context";
import AnimeCard from "./AnimeCard";

const Container = styled.main`
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.75rem 1.25rem 0;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
`;

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
  width: fit-content;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.5rem;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr;
  }
`;

const PlayerColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const VideoFrame = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  background: #000;
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const StyledVideo = styled.video`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  background: #000;
`;

const ControlBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const NavButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const ActionBtn = styled.button<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.85rem;
  font-weight: 600;
  background: ${({ theme, $primary }) =>
    $primary ? theme.colors.primary : theme.colors.bgSecondary};
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.colors.primary : theme.colors.border};
  color: #fff;
  transition: opacity 0.2s ease, background 0.2s ease;

  &:hover:not(:disabled) {
    background: ${({ theme, $primary }) =>
      $primary ? theme.colors.primaryHover : theme.colors.surfaceHover};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const InfoCard = styled.div`
  padding: 1.5rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const Title = styled.h1`
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const EpisodeLabel = styled.p`
  font-size: 0.92rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  font-size: 0.86rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const MetaItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
`;

const Synopsis = styled.p`
  font-size: 0.95rem;
  color: rgba(244, 244, 248, 0.85);
  line-height: 1.65;
`;

const GenreRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

const GenreTag = styled.span`
  font-size: 0.76rem;
  padding: 0.22rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: rgba(139, 92, 246, 0.14);
  border: 1px solid rgba(139, 92, 246, 0.3);
  color: #e9d5ff;
`;

const Sidebar = styled.aside`
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  padding: 1rem 1.2rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 700;
  font-size: 0.98rem;
`;

const EpisodeList = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0.6rem;
  gap: 0.45rem;
  max-height: 520px;
  overflow-y: auto;
`;

const EpisodeButton = styled.button<{ $active: boolean }>`
  width: 100%;
  text-align: left;
  padding: 0.85rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) =>
    $active ? "rgba(139, 92, 246, 0.2)" : theme.colors.bgSecondary};
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : "transparent"};
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: background 0.2s ease, border-color 0.2s ease;

  &:hover {
    background: ${({ theme, $active }) =>
      $active ? "rgba(139, 92, 246, 0.25)" : theme.colors.surfaceHover};
  }
`;

const EpNumber = styled.span<{ $active: boolean }>`
  width: 30px;
  height: 30px;
  border-radius: 8px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : "rgba(255, 255, 255, 0.08)"};
  color: #fff;
`;

const EpInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  flex: 1;
`;

const EpTitle = styled.span`
  font-size: 0.88rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const EpDuration = styled.span`
  font-size: 0.76rem;
  color: ${({ theme }) => theme.colors.textDim};
`;

const RelatedSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const RelatedTitle = styled.h2`
  font-size: 1.35rem;
  font-weight: 800;
`;

const RelatedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1.25rem;
`;

export default function WatchClient({
  anime,
  related,
}: {
  anime: AnimeItem;
  related: AnimeItem[];
}) {
  const [episodeIndex, setEpisodeIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(anime.slug);
  const currentEpisode = anime.episodes[episodeIndex];

  const hasPrev = episodeIndex > 0;
  const hasNext = episodeIndex < anime.episodes.length - 1;

  return (
    <Container>
      <BackLink href="/">
        <ArrowLeft size={16} />
        Back to Home
      </BackLink>

      <Layout>
        <PlayerColumn>
          <VideoFrame>
            <StyledVideo
              key={currentEpisode.videoUrl + "-" + currentEpisode.number}
              controls
              playsInline
              preload="metadata"
              src={currentEpisode.videoUrl}
            >
              Your browser does not support HTML5 video playback.
            </StyledVideo>
          </VideoFrame>

          <ControlBar>
            <NavButtonGroup>
              <ActionBtn
                type="button"
                disabled={!hasPrev}
                onClick={() => setEpisodeIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={16} />
                Prev Ep
              </ActionBtn>
              <ActionBtn
                type="button"
                disabled={!hasNext}
                onClick={() =>
                  setEpisodeIndex((i) => Math.min(anime.episodes.length - 1, i + 1))
                }
              >
                Next Ep
                <ChevronRight size={16} />
              </ActionBtn>
            </NavButtonGroup>

            <ActionBtn
              type="button"
              $primary={saved}
              onClick={() => toggleWatchlist(anime.slug)}
            >
              {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
              {saved ? "Saved in Watchlist" : "Add to Watchlist"}
            </ActionBtn>
          </ControlBar>

          <InfoCard>
            <div>
              <EpisodeLabel>
                Now Playing: Episode {currentEpisode.number} &mdash;{" "}
                {currentEpisode.title}
              </EpisodeLabel>
              <Title>{anime.title}</Title>
            </div>
            <MetaRow>
              <MetaItem>
                <Star size={15} fill="#f59e0b" color="#f59e0b" />
                {anime.rating.toFixed(1)}
              </MetaItem>
              <MetaItem>
                <Calendar size={15} />
                {anime.year}
              </MetaItem>
              <MetaItem>{anime.studio}</MetaItem>
              <MetaItem>
                <ShieldCheck size={15} color="#10b981" />
                {anime.license}
              </MetaItem>
            </MetaRow>
            <Synopsis>{currentEpisode.synopsis}</Synopsis>
            <GenreRow>
              {anime.genres.map((genre) => (
                <GenreTag key={genre}>{genre}</GenreTag>
              ))}
            </GenreRow>
          </InfoCard>
        </PlayerColumn>

        <Sidebar>
          <SidebarHeader>
            <span>Episodes</span>
            <span style={{ color: "#9ea0b8", fontSize: "0.84rem" }}>
              {anime.episodes.length} total
            </span>
          </SidebarHeader>
          <EpisodeList>
            {anime.episodes.map((ep, idx) => {
              const active = idx === episodeIndex;
              return (
                <EpisodeButton
                  key={ep.number}
                  type="button"
                  $active={active}
                  onClick={() => setEpisodeIndex(idx)}
                >
                  <EpNumber $active={active}>
                    {active ? <Play size={12} fill="#fff" color="#fff" /> : ep.number}
                  </EpNumber>
                  <EpInfo>
                    <EpTitle>{ep.title}</EpTitle>
                    <EpDuration>{ep.duration}</EpDuration>
                  </EpInfo>
                </EpisodeButton>
              );
            })}
          </EpisodeList>
        </Sidebar>
      </Layout>

      <RelatedSection>
        <RelatedTitle>Up Next &amp; Recommended</RelatedTitle>
        <RelatedGrid>
          {related.map((item) => (
            <AnimeCard key={item.slug} anime={item} />
          ))}
        </RelatedGrid>
      </RelatedSection>
    </Container>
  );
}
