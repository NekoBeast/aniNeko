"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import styled from "styled-components";
import { Flame, Sparkles, ArrowRight } from "lucide-react";
import { ANIME_CATALOG, GENRES, getFeaturedAnime } from "@/lib/anime-data";
import HeroBanner from "./HeroBanner";
import AnimeCard from "./AnimeCard";

const Container = styled.main`
  max-width: 1320px;
  margin: 0 auto;
  padding: 2rem 1.25rem 0;
  display: flex;
  flex-direction: column;
  gap: 3rem;
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const SectionHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const SectionTitle = styled.h2`
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const ViewAllLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};

  &:hover {
    text-decoration: underline;
  }
`;

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
`;

const Pill = styled.button<{ $active: boolean }>`
  padding: 0.45rem 1rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.86rem;
  font-weight: 600;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $active }) =>
    $active ? "#fff" : theme.colors.textMuted};
  transition: all 0.2s ease;

  &:hover {
    color: #fff;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.35rem;
`;

const EmptyState = styled.div`
  padding: 3rem 1.5rem;
  text-align: center;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
`;

export default function HomeClient() {
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const featured = getFeaturedAnime();

  const trending = useMemo(
    () => ANIME_CATALOG.filter((item) => item.trending),
    []
  );

  const filtered = useMemo(() => {
    if (selectedGenre === "All") return ANIME_CATALOG;
    return ANIME_CATALOG.filter((item) => item.genres.includes(selectedGenre));
  }, [selectedGenre]);

  return (
    <Container>
      <HeroBanner anime={featured} />

      <Section>
        <SectionHeader>
          <SectionTitle>
            <Flame size={22} color="#ec4899" />
            Trending Now
          </SectionTitle>
          <ViewAllLink href="/browse">
            View all <ArrowRight size={16} />
          </ViewAllLink>
        </SectionHeader>
        <Grid>
          {trending.map((anime) => (
            <AnimeCard key={anime.slug} anime={anime} />
          ))}
        </Grid>
      </Section>

      <Section>
        <SectionHeader>
          <SectionTitle>
            <Sparkles size={22} color="#8b5cf6" />
            Explore Open-Source Catalog
          </SectionTitle>
        </SectionHeader>

        <FilterBar>
          {GENRES.map((genre) => (
            <Pill
              key={genre}
              type="button"
              $active={selectedGenre === genre}
              onClick={() => setSelectedGenre(genre)}
            >
              {genre}
            </Pill>
          ))}
        </FilterBar>

        {filtered.length > 0 ? (
          <Grid>
            {filtered.map((anime) => (
              <AnimeCard key={anime.slug} anime={anime} />
            ))}
          </Grid>
        ) : (
          <EmptyState>No titles found for {selectedGenre}.</EmptyState>
        )}
      </Section>
    </Container>
  );
}
