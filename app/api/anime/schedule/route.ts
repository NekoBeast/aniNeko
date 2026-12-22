import { NextRequest, NextResponse } from "next/server";
import {
  fetchWeeklySchedule,
  resolveAnimeIdByTitle,
} from "@/lib/anime/anilist";

export async function GET(request: NextRequest) {
  try {
    const resolveTitle = request.nextUrl.searchParams.get("resolve");
    if (resolveTitle) {
      const alParam = request.nextUrl.searchParams.get("anilistId");
      const anilistId = alParam ? Number(alParam) : undefined;
      const id = await resolveAnimeIdByTitle(resolveTitle, anilistId);
      if (!id) {
        return NextResponse.json(
          { error: "No matching stream found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ id });
    }

    const { items } = await fetchWeeklySchedule();
    return NextResponse.json(
      { items, fetchedAt: new Date().toISOString() },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load schedule";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
