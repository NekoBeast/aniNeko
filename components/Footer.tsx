import Link from "next/link";
import { NekoLogo } from "./NekoLogo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-800/80 bg-[#050506]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <NekoLogo />
          <p className="max-w-xl text-xs leading-relaxed text-zinc-400">
            aniNeko is an open-source (MIT) anime discovery app powered by
            public AniList data. GitHub Pages does not provide video playback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-400">
          <Link href="/" className="transition hover:text-white">
            Home
          </Link>
          <Link href="/browse" className="transition hover:text-white">
            Browse
          </Link>
          <Link href="/schedule" className="transition hover:text-white">
            Schedule
          </Link>
          <Link href="/watchlist" className="transition hover:text-white">
            Watchlist
          </Link>
        </div>
      </div>
    </footer>
  );
}
