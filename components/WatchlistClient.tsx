"use client";

import React from "react";
import Link from "next/link";
import styled from "styled-components";
import { Bookmark, Compass } from "lucide-react";
import { ANIME_CATALOG } from "@/lib/anime-data";
import { useWatchlist } from "@/lib/watchlist-context";
import AnimeCard from "./AnimeCard";

const Container = styled.main`
  max-width: 1320px;
  margin: 0 auto;
  padding: 2.5rem 1.25rem 0;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
`;

const Title = styled.h1`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.96rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.35rem;
`;

const EmptyBox = styled.div`
  padding: 4.5rem 1.5rem;
  text-align: center;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
`;

const EmptyText = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 400px;
`;

const BrowseBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.75rem 1.45rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.gradient};
  color: #fff;
  font-weight: 700;
  font-size: 0.92rem;
`;

export default function WatchlistClient() {
  const { watchlist } = useWatchlist();
  const savedAnime = ANIME_CATALOG.filter((item) => watchlist.includes(item.slug));

  return (
    <Container>
      <Header>
        <Title>
          <Bookmark size={26} color="#ec4899" />
          My Watchlist
        </Title>
        <Subtitle>
          Titles you&apos;ve bookmarked are stored locally in your browser.
        </Subtitle>
      </Header>

      {savedAnime.length > 0 ? (
        <Grid>
          {savedAnime.map((anime) => (
            <AnimeCard key={anime.slug} anime={anime} />
          ))}
        </Grid>
      ) : (
        <EmptyBox>
          <Bookmark size={42} color="#6c6f89" />
          <EmptyText>
            Your watchlist is empty. Bookmark any anime to quickly come back and stream it later.
          </EmptyText>
          <BrowseBtn href="/browse">
            <Compass size={16} />
            Browse Catalog
          </BrowseBtn>
        </EmptyBox>
      )}
    </Container>
  );
}
