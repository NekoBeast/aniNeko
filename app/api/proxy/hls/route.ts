import { NextRequest, NextResponse } from "next/server";
import {
  buildUpstreamHeaders,
  rewriteM3u8Manifest,
  validateProxyUrl,
} from "@/lib/anime/proxy";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const target = validateProxyUrl(sp.get("url"));
  if (!target) {
    return NextResponse.json({ error: "Invalid url parameter" }, { status: 400 });
  }

  const ref = sp.get("ref");
  const org = sp.get("org");
  const range = request.headers.get("range");

  try {
    const upstream = await fetch(target.toString(), {
      headers: buildUpstreamHeaders(ref, org, range),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json(
        { error: `Upstream returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const contentType = upstream.headers.get("content-type") || "";
    const finalUrl = upstream.url || target.toString();
    const isManifestCandidate =
      finalUrl.includes(".m3u8") ||
      contentType.includes("mpegurl") ||
      contentType.includes("application/x-mpegURL") ||
      contentType.includes("text/plain");

    if (isManifestCandidate) {
      const text = await upstream.text();
      if (text.trimStart().startsWith("#EXTM3U")) {
        const rewritten = rewriteM3u8Manifest(text, finalUrl, ref, org);
        return new NextResponse(rewritten, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store",
          },
        });
      }
      return new NextResponse(text, {
        status: 200,
        headers: {
          "Content-Type": contentType || "text/plain; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-store",
        },
      });
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      contentType && !contentType.includes("text/html")
        ? contentType
        : "video/mp2t"
    );
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "public, max-age=300");

    const contentLength = upstream.headers.get("content-length");
    const contentRange = upstream.headers.get("content-range");
    const acceptRanges = upstream.headers.get("accept-ranges");
    if (contentLength) headers.set("Content-Length", contentLength);
    if (contentRange) headers.set("Content-Range", contentRange);
    if (acceptRanges) headers.set("Accept-Ranges", acceptRanges);

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Stream proxy request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
