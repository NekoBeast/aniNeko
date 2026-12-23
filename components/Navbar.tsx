"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  CalendarDays,
  Compass,
  Home,
  Loader2,
  Menu,
  Search,
  Star,
  X,
} from "lucide-react";
import { fetchAnimeSearch } from "@/lib/anime/anilist";
import { animeDetailsHref } from "@/lib/anime/links";
import { NekoLogo } from "./NekoLogo";
import { AnimeImage } from "./AnimeImage";
import type { AnimeCard } from "@/lib/anime/types";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/browse", label: "Browse", icon: Compass },
  { href: "/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/watchlist", label: "Watchlist", icon: Bookmark },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AnimeCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setMobileSearchOpen(true);
          setMobileMenuOpen(false);
          setTimeout(() => mobileInputRef.current?.focus(), 40);
        } else {
          desktopInputRef.current?.focus();
        }
      } else if (e.key === "Escape") {
        setOpenDropdown(false);
        desktopInputRef.current?.blur();
        mobileInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchAnimeSearch({ q: trimmed }, controller.signal);
        if (!controller.signal.aborted) {
          setResults(data.items.slice(0, 6));
          setOpenDropdown(true);
        }
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
          setOpenDropdown(false);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpenDropdown(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/browse?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/browse");
    }
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setResults([]);
      setLoading(false);
      setOpenDropdown(false);
    }
  };

  const SearchDropdown =
    openDropdown && results.length > 0 ? (
      <div className="absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-2xl border border-zinc-800 bg-[#101013] shadow-2xl shadow-black/90">
        <div className="max-h-[65vh] overflow-y-auto divide-y divide-zinc-800/70">
          {results.map((item) => (
            <Link
              key={item.id}
              href={animeDetailsHref(item.id)}
              onClick={() => {
                setOpenDropdown(false);
                setMobileSearchOpen(false);
              }}
              className="flex items-center gap-3 p-2.5 transition hover:bg-zinc-900"
            >
              <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                <AnimeImage
                  src={item.coverUrl}
                  alt={item.displayTitle}
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-100">
                  {item.displayTitle}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  {item.format && <span>{item.format}</span>}
                  {item.seasonYear && <span>{item.seasonYear}</span>}
                  {item.averageScore && (
                    <span className="inline-flex items-center gap-0.5 text-[#ff9f43]">
                      <Star className="h-3 w-3 fill-[#ff9f43]" />
                      {(item.averageScore / 10).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full border-t border-zinc-800 bg-zinc-900/70 px-4 py-2.5 text-center text-xs font-semibold text-[#ff7a18] transition hover:bg-zinc-900 hover:text-[#ff9f43]"
        >
          View all results for &ldquo;{query.trim()}&rdquo; →
        </button>
      </div>
    ) : null;

  return (
    <header
      ref={searchWrapRef}
      className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#050506]/95 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-2.5 sm:gap-4 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 lg:gap-6 min-w-0">
          <NekoLogo />

          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 rounded-xl border border-zinc-800/80 bg-[#0d0d10] p-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 lg:px-3 py-1.5 text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-zinc-800 text-white shadow-sm"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? "text-[#ff7a18]" : "text-zinc-500"
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop & Tablet inline search box */}
        <div className="relative hidden sm:block flex-1 max-w-xs md:max-w-sm lg:max-w-md">
          <form onSubmit={handleSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              ref={desktopInputRef}
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => {
                if (results.length > 0) setOpenDropdown(true);
              }}
              placeholder="Search anime... (/)"
              aria-label="Search anime"
              className="w-full rounded-xl border border-zinc-800 bg-[#101013] py-2 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500 transition focus:border-[#ff7a18]/70 focus:bg-[#141418] focus:outline-none"
            />
            {loading ? (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#ff7a18]" />
            ) : query ? (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden lg:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                /
              </kbd>
            )}
          </form>

          {SearchDropdown}
        </div>

        {/* Mobile action buttons (< sm) & tablet menu toggle (< md) */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileMenuOpen(false);
              setTimeout(() => mobileInputRef.current?.focus(), 40);
            }}
            aria-label="Toggle search"
            className={`inline-flex sm:hidden h-10 w-10 items-center justify-center rounded-xl border transition ${
              mobileSearchOpen
                ? "border-[#ff7a18]/60 bg-[#ff7a18]/15 text-[#ff7a18]"
                : "border-zinc-800 bg-[#101013] text-zinc-300 hover:text-white"
            }`}
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-[#101013] text-zinc-300 hover:border-zinc-700 hover:text-white"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable full-width mobile search (< sm) */}
      {mobileSearchOpen && (
        <div className="border-t border-zinc-800 bg-[#08080a] px-3 py-2.5 sm:hidden">
          <div className="relative">
            <form onSubmit={handleSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onFocus={() => {
                  if (results.length > 0) setOpenDropdown(true);
                }}
                placeholder="Search anime title..."
                aria-label="Search anime"
                className="w-full rounded-xl border border-zinc-800 bg-[#101013] py-2.5 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#ff7a18]/70 focus:outline-none"
              />
              {loading ? (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#ff7a18]" />
              ) : (
                query && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )
              )}
            </form>
            {SearchDropdown}
          </div>
        </div>
      )}

      {/* Mobile / Small-tablet drawer navigation (< md) */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-800 bg-[#0a0a0c] px-3 sm:px-6 py-3 md:hidden">
          <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-center sm:justify-start gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "border-[#ff7a18]/40 bg-[#ff7a18]/12 text-[#ff7a18]"
                      : "border-zinc-800 bg-[#121215] text-zinc-300"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
