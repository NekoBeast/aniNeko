import { NextResponse } from "next/server";
import { fetchHomeFeed } from "@/lib/anime/miruro";

export async function GET() {
  try {
    const feed = await fetchHomeFeed();
    return NextResponse.json(feed, {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch home feed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
