import { NextResponse } from "next/server";
import { getUpstreamBase } from "@/lib/anime/miruro";

export async function GET() {
  return NextResponse.json({
    ok: true,
    name: "aniNeko",
    upstream: getUpstreamBase(),
    timestamp: new Date().toISOString(),
  });
}
