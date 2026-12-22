import Link from "next/link";

export function NekoLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 select-none focus:outline-none"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700/80 bg-[#111114] shadow-md shadow-black/60 transition duration-200 group-hover:border-[#ff7a18]/70">
        <svg
          viewBox="0 0 64 64"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          {/* Minimalist monochrome cat silhouette */}
          <path
            d="M14 25L18 11L28.5 19.5C30.8 18.8 33.2 18.8 35.5 19.5L46 11L50 25C52.6 28.8 54 33.2 54 37.8C54 47.9 44.2 54.5 32 54.5C19.8 54.5 10 47.9 10 37.8C10 33.2 11.4 28.8 14 25Z"
            fill="#18181b"
            stroke="#ffffff"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Sweet orange inner ear accents */}
          <path d="M19.5 16.5L25 21L18.5 23.5L19.5 16.5Z" fill="#ff7a18" />
          <path d="M44.5 16.5L39 21L45.5 23.5L44.5 16.5Z" fill="#ff7a18" />
          {/* Crisp sweet-orange play glyph */}
          <path d="M27.5 29.5L40.5 37L27.5 44.5V29.5Z" fill="#ff7a18" />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline text-xl font-bold tracking-tight">
          <span className="text-white">ani</span>
          <span className="text-[#ff7a18] transition-colors group-hover:text-[#ff9843]">
            Neko
          </span>
        </span>
      )}
    </Link>
  );
}
