import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "aniNeko — Open-Source Anime Streaming",
    template: "%s | aniNeko",
  },
  description:
    "aniNeko is a fast, open-source anime streaming web app powered by public anime APIs with HLS playback, subtitles, dubs, and weekly airing schedules.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-[#050506] text-zinc-50 selection:bg-[#ff7a18]/30 selection:text-white"
        suppressHydrationWarning
      >
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 h-16 border-b border-zinc-800/80 bg-[#050506]/90 backdrop-blur-xl" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
