"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import styled from "styled-components";
import { Search, Play, Bookmark, Compass, Home, Menu, X } from "lucide-react";
import { useWatchlist } from "@/lib/watchlist-context";

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 50;
  width: 100%;
  background: rgba(9, 9, 15, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Inner = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 1.25rem;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-weight: 800;
  font-size: 1.35rem;
  letter-spacing: -0.03em;
  flex-shrink: 0;
`;

const LogoMark = styled.span`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.gradient};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${({ theme }) => theme.shadows.glow};
`;

const BrandAccent = styled.span`
  background: ${({ theme }) => theme.colors.gradient};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: none;
  }
`;

const NavItem = styled(Link)<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.92rem;
  font-weight: 500;
  color: ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.textMuted)};
  background: ${({ $active }) =>
    $active ? "rgba(139, 92, 246, 0.16)" : "transparent"};
  border: 1px solid
    ${({ $active }) =>
      $active ? "rgba(139, 92, 246, 0.4)" : "transparent"};
  transition: all 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface};
  }
`;

const BadgeCount = styled.span`
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: ${({ theme }) => theme.radii.full};
`;

const SearchForm = styled.form`
  position: relative;
  flex: 1;
  max-width: 300px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: none;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textDim};
  pointer-events: none;
`;

const SearchInput = styled.input`
  width: 100%;
  height: 40px;
  padding: 0 1rem 0 2.45rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.88rem;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textDim};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: inline-flex;
  }
`;

const MobileMenu = styled.div`
  display: none;
  padding: 1rem 1.25rem 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.bgSecondary};
  flex-direction: column;
  gap: 0.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: flex;
  }
`;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { watchlist } = useWatchlist();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/browse?q=${encodeURIComponent(trimmed)}`);
      setMobileOpen(false);
    } else {
      router.push("/browse");
      setMobileOpen(false);
    }
  };

  return (
    <Header>
      <Inner>
        <Brand href="/">
          <LogoMark>
            <Play size={18} fill="#ffffff" color="#ffffff" />
          </LogoMark>
          <span>
            Ani<BrandAccent>Neko</BrandAccent>
          </span>
        </Brand>

        <NavLinks>
          <NavItem href="/" $active={pathname === "/"}>
            <Home size={16} />
            Home
          </NavItem>
          <NavItem href="/browse" $active={pathname.startsWith("/browse")}>
            <Compass size={16} />
            Browse
          </NavItem>
          <NavItem href="/watchlist" $active={pathname.startsWith("/watchlist")}>
            <Bookmark size={16} />
            Watchlist
            {watchlist.length > 0 && <BadgeCount>{watchlist.length}</BadgeCount>}
          </NavItem>
        </NavLinks>

        <SearchForm onSubmit={handleSearch}>
          <SearchIcon size={16} />
          <SearchInput
            type="text"
            placeholder="Search free anime..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search anime"
          />
        </SearchForm>

        <MobileMenuButton
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </MobileMenuButton>
      </Inner>

      {mobileOpen && (
        <MobileMenu>
          <NavItem href="/" $active={pathname === "/"} onClick={() => setMobileOpen(false)}>
            <Home size={16} />
            Home
          </NavItem>
          <NavItem
            href="/browse"
            $active={pathname.startsWith("/browse")}
            onClick={() => setMobileOpen(false)}
          >
            <Compass size={16} />
            Browse
          </NavItem>
          <NavItem
            href="/watchlist"
            $active={pathname.startsWith("/watchlist")}
            onClick={() => setMobileOpen(false)}
          >
            <Bookmark size={16} />
            Watchlist
            {watchlist.length > 0 && <BadgeCount>{watchlist.length}</BadgeCount>}
          </NavItem>
        </MobileMenu>
      )}
    </Header>
  );
}
