import { NextRequest, NextResponse } from "next/server";
import {
  buildUpstreamHeaders,
  srtToVtt,
  validateProxyUrl,
} from "@/lib/anime/proxy";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const target = validateProxyUrl(sp.get("url"));
  if (!target) {
    return NextResponse.json({ error: "Invalid subtitle url" }, { status: 400 });
  }

  const ref = sp.get("ref");
  const org = sp.get("org");

  try {
    const upstream = await fetch(target.toString(), {
      headers: buildUpstreamHeaders(ref, org),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Subtitle upstream returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const raw = await upstream.text();
    const vtt = srtToVtt(raw);

    return new NextResponse(vtt, {
      status: 200,
      headers: {
        "Content-Type": "text/vtt; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Subtitle proxy failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
