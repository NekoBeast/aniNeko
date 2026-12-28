"use client";

import React, { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import styled from "styled-components";
import { Search, Compass } from "lucide-react";
import { ANIME_CATALOG, GENRES } from "@/lib/anime-data";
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
  gap: 0.5rem;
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

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const SearchWrapper = styled.div`
  position: relative;
  max-width: 460px;
`;

const StyledSearchIcon = styled(Search)`
  position: absolute;
  left: 0.95rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textDim};
`;

const SearchInput = styled.input`
  width: 100%;
  height: 44px;
  padding: 0 1rem 0 2.65rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.92rem;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Pill = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.95rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.84rem;
  font-weight: 600;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.bgSecondary};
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
  padding: 4rem 1.5rem;
  text-align: center;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
`;

export default function BrowseClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANIME_CATALOG.filter((item) => {
      const matchesGenre =
        selectedGenre === "All" || item.genres.includes(selectedGenre);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.japaneseTitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q));
      return matchesGenre && matchesQuery;
    });
  }, [query, selectedGenre]);

  return (
    <Container>
      <Header>
        <Title>
          <Compass size={26} color="#8b5cf6" />
          Browse Catalog
        </Title>
        <Subtitle>
          Discover free, open-source animated shorts and series ready to stream instantly.
        </Subtitle>
      </Header>

      <Controls>
        <SearchWrapper>
          <StyledSearchIcon size={17} />
          <SearchInput
            type="text"
            placeholder="Search by title, genre, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </SearchWrapper>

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
      </Controls>

      {results.length > 0 ? (
        <Grid>
          {results.map((anime) => (
            <AnimeCard key={anime.slug} anime={anime} />
          ))}
        </Grid>
      ) : (
        <EmptyState>
          No anime matched your filters. Try clearing your search or selecting &ldquo;All&rdquo;.
        </EmptyState>
      )}
    </Container>
  );
}
