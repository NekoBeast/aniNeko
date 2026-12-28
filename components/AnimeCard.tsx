"use client";

import React from "react";
import Link from "next/link";
import styled from "styled-components";
import { Play, Star, Bookmark, BookmarkCheck } from "lucide-react";
import type { AnimeItem } from "@/lib/anime-data";
import { useWatchlist } from "@/lib/watchlist-context";

const Card = styled.article`
  group: card;
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-5px);
    border-color: ${({ theme }) => theme.colors.borderHover};
    box-shadow: ${({ theme }) => theme.shadows.card};
  }
`;

const PosterLink = styled(Link)`
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
`;

const PosterArt = styled.div<{ $gradient: string }>`
  width: 100%;
  height: 100%;
  background: ${({ $gradient }) => $gradient};
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: transform 0.35s ease;

  ${Card}:hover & {
    transform: scale(1.05);
  }
`;

const JapaneseOverlay = styled.span`
  position: absolute;
  bottom: 0.65rem;
  left: 0.85rem;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.72);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
`;

const PlayOverlay = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(9, 9, 15, 0.65);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s ease, background 0.25s ease;

  ${Card}:hover & {
    transform: scale(1.12);
    background: ${({ theme }) => theme.colors.primary};
  }
`;

const Badge = styled.span`
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 2;
  padding: 0.22rem 0.6rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  background: rgba(9, 9, 15, 0.78);
  backdrop-filter: blur(6px);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.16);
`;

const BookmarkBtn = styled.button<{ $saved: boolean }>`
  position: absolute;
  top: 0.65rem;
  right: 0.65rem;
  z-index: 3;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $saved, theme }) =>
    $saved ? theme.colors.primary : "rgba(9, 9, 15, 0.72)"};
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  transition: transform 0.2s ease, background 0.2s ease;

  &:hover {
    transform: scale(1.08);
    background: ${({ theme }) => theme.colors.primaryHover};
  }
`;

const Body = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  flex: 1;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

const Title = styled(Link)`
  font-size: 1.02rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.3;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Rating = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.warning};
  flex-shrink: 0;
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const GenreRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.35rem;
`;

const GenreTag = styled.span`
  font-size: 0.72rem;
  padding: 0.18rem 0.55rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: rgba(255, 255, 255, 0.06);
  color: ${({ theme }) => theme.colors.textMuted};
`;

export default function AnimeCard({ anime }: { anime: AnimeItem }) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(anime.slug);

  return (
    <Card>
      <Badge>{anime.badge}</Badge>
      <BookmarkBtn
        type="button"
        $saved={saved}
        onClick={() => toggleWatchlist(anime.slug)}
        aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
        title={saved ? "Remove from watchlist" : "Add to watchlist"}
      >
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      </BookmarkBtn>

      <PosterLink href={`/watch/${anime.slug}`}>
        <PosterArt $gradient={anime.gradient}>
          <PlayOverlay>
            <Play size={22} fill="#fff" color="#fff" />
          </PlayOverlay>
          <JapaneseOverlay>{anime.japaneseTitle}</JapaneseOverlay>
        </PosterArt>
      </PosterLink>

      <Body>
        <TitleRow>
          <Title href={`/watch/${anime.slug}`}>{anime.title}</Title>
          <Rating>
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            {anime.rating.toFixed(1)}
          </Rating>
        </TitleRow>
        <Meta>
          <span>{anime.year}</span>
          <span>&bull;</span>
          <span>
            {anime.episodes.length} {anime.episodes.length === 1 ? "Episode" : "Episodes"}
          </span>
          <span>&bull;</span>
          <span>{anime.license}</span>
        </Meta>
        <GenreRow>
          {anime.genres.slice(0, 3).map((genre) => (
            <GenreTag key={genre}>{genre}</GenreTag>
          ))}
        </GenreRow>
      </Body>
    </Card>
  );
}
