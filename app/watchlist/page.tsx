import type { Metadata } from "next";
import { WatchlistClient } from "@/components/WatchlistClient";

export const metadata: Metadata = {
  title: "Watchlist & History",
};

export default function WatchlistPage() {
  return <WatchlistClient />;
}
