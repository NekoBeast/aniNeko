import { NextRequest, NextResponse } from "next/server";
import { fetchWatchPayload } from "@/lib/anime/miruro";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const epParam = request.nextUrl.searchParams.get("ep");
    const ep = epParam ? Number(epParam) : 1;
    const payload = await fetchWatchPayload(id, Number.isFinite(ep) ? ep : 1);
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=180",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load episode data";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
