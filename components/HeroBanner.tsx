"use client";

import React from "react";
import Link from "next/link";
import styled from "styled-components";
import { Play, Bookmark, BookmarkCheck, Star, Calendar, Film } from "lucide-react";
import type { AnimeItem } from "@/lib/anime-data";
import { useWatchlist } from "@/lib/watchlist-context";

const HeroSection = styled.section<{ $bg: string }>`
  position: relative;
  border-radius: ${({ theme }) => theme.radii.xl};
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $bg }) => $bg};
  padding: 3.5rem 2.75rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 400px;
  box-shadow: ${({ theme }) => theme.shadows.card};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 2.25rem 1.5rem;
    min-height: 340px;
  }
`;

const GlowOrb = styled.div<{ $color: string }>`
  position: absolute;
  top: -80px;
  right: -60px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  filter: blur(110px);
  opacity: 0.35;
  pointer-events: none;
`;

const Content = styled.div`
  position: relative;
  z-index: 2;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
`;

const Kicker = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  width: fit-content;
  padding: 0.3rem 0.8rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: rgba(139, 92, 246, 0.22);
  border: 1px solid rgba(139, 92, 246, 0.45);
  color: #e9d5ff;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

const Title = styled.h1`
  font-size: clamp(2.1rem, 4.5vw, 3.4rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
`;

const JapaneseSub = styled.span`
  display: block;
  font-size: 1rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 0.35rem;
`;

const Description = styled.p`
  font-size: 1rem;
  color: rgba(244, 244, 248, 0.85);
  line-height: 1.65;
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  font-size: 0.88rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const MetaItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
  margin-top: 0.4rem;
`;

const PrimaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 1.6rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.gradient};
  color: #fff;
  font-weight: 700;
  font-size: 0.95rem;
  box-shadow: ${({ theme }) => theme.shadows.glow};
  transition: transform 0.2s ease, opacity 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    opacity: 0.95;
  }
`;

const SecondaryButton = styled.button<{ $saved: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.82rem 1.45rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $saved }) =>
    $saved ? "rgba(139, 92, 246, 0.25)" : "rgba(255, 255, 255, 0.08)"};
  border: 1px solid
    ${({ $saved }) =>
      $saved ? "rgba(139, 92, 246, 0.55)" : "rgba(255, 255, 255, 0.16)"};
  color: #fff;
  font-weight: 600;
  font-size: 0.95rem;
  backdrop-filter: blur(8px);
  transition: background 0.2s ease, transform 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
    transform: translateY(-2px);
  }
`;

export default function HeroBanner({ anime }: { anime: AnimeItem }) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(anime.slug);

  return (
    <HeroSection $bg={anime.bannerGradient}>
      <GlowOrb $color={anime.accentColor} />
      <Content>
        <Kicker>
          <Star size={13} fill="#e9d5ff" color="#e9d5ff" />
          Free Open-Source Feature
        </Kicker>
        <div>
          <Title>{anime.title}</Title>
          <JapaneseSub>{anime.japaneseTitle}</JapaneseSub>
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
          <MetaItem>
            <Film size={15} />
            {anime.episodes.length} Episodes
          </MetaItem>
          <MetaItem>{anime.license}</MetaItem>
        </MetaRow>
        <Description>{anime.description}</Description>
        <Actions>
          <PrimaryButton href={`/watch/${anime.slug}`}>
            <Play size={18} fill="#fff" color="#fff" />
            Watch Now
          </PrimaryButton>
          <SecondaryButton
            type="button"
            $saved={saved}
            onClick={() => toggleWatchlist(anime.slug)}
          >
            {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            {saved ? "In Watchlist" : "Add to Watchlist"}
          </SecondaryButton>
        </Actions>
      </Content>
    </HeroSection>
  );
}
