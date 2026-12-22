const PROXY_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^0\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
  /\.local$/i,
  /\.internal$/i,
];

export function validateProxyUrl(raw: string | null): URL | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const host = parsed.hostname.replace(/^\[|\]$/g, "");
    if (PRIVATE_IP_PATTERNS.some((re) => re.test(host))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildUpstreamHeaders(
  ref: string | null,
  org: string | null,
  rangeHeader?: string | null
): HeadersInit {
  const headers: Record<string, string> = {
    "User-Agent": PROXY_UA,
    Accept: "*/*",
  };
  if (ref) headers.Referer = ref;
  if (org) headers.Origin = org;
  if (rangeHeader) headers.Range = rangeHeader;
  return headers;
}

export function buildProxyHlsUrl(
  targetUrl: string,
  ref: string | null,
  org: string | null
): string {
  const sp = new URLSearchParams({ url: targetUrl });
  if (ref) sp.set("ref", ref);
  if (org) sp.set("org", org);
  return `/api/proxy/hls?${sp.toString()}`;
}

export function rewriteM3u8Manifest(
  manifestText: string,
  baseUrl: string,
  ref: string | null,
  org: string | null
): string {
  const resolveAbsolute = (maybeRel: string): string => {
    try {
      return new URL(maybeRel, baseUrl).toString();
    } catch {
      return maybeRel;
    }
  };

  const lines = manifestText.split(/\r?\n/);
  const rewritten = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;

    // Rewrite URI="..." inside HLS tags (EXT-X-MEDIA, EXT-X-KEY, EXT-X-MAP, EXT-X-I-FRAME-STREAM-INF)
    if (trimmed.startsWith("#")) {
      return line.replace(/URI="([^"]+)"/g, (_match, uri: string) => {
        const abs = resolveAbsolute(uri);
        return `URI="${buildProxyHlsUrl(abs, ref, org)}"`;
      });
    }

    // Rewrite segment or variant playlist URL
    const abs = resolveAbsolute(trimmed);
    return buildProxyHlsUrl(abs, ref, org);
  });

  return rewritten.join("\n");
}

export function srtToVtt(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("WEBVTT")) {
    return rawText;
  }
  const normalized = trimmed
    .replace(/\r\n/g, "\n")
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
  return `WEBVTT\n\n${normalized}\n`;
}
