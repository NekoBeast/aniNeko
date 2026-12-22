import { NextRequest, NextResponse } from "next/server";
import { fetchSearch } from "@/lib/anime/miruro";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const data = await fetchSearch({
      q: sp.get("q") ?? undefined,
      cursor: sp.get("cursor") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      format: sp.get("format") ?? undefined,
      status: sp.get("status") ?? undefined,
      season: sp.get("season") ?? undefined,
      genres: sp.get("genres") ?? undefined,
      tracks: sp.get("tracks") ?? undefined,
      yearFrom: sp.get("yearFrom") ?? undefined,
      yearTo: sp.get("yearTo") ?? undefined,
    });
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=180",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to search anime";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
