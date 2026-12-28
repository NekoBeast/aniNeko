import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import StyledComponentsRegistry from "@/lib/registry";
import { WatchlistProvider } from "@/lib/watchlist-context";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AniNeko — Free Open-Source Anime Streaming",
  description:
    "Watch free, open-source animated shorts and series online. Built with Next.js and styled-components.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <StyledComponentsRegistry>
          <WatchlistProvider>
            <Navbar />
            {children}
            <Footer />
          </WatchlistProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
