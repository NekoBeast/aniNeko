/**
 * Minimal SvelteKit `devalue` payload unflatten helper + NDJSON stream parser.
 * Parses SvelteKit `__data.json` responses (both initial `nodes` and deferred `chunk` lines)
 * and resolves `["Promise", chunkId]` references automatically.
 */

export function unflattenDevalue(
  parsed: unknown,
  chunks?: Record<string, unknown>
): unknown {
  if (typeof parsed === "number") return parsed;
  if (!Array.isArray(parsed) || parsed.length === 0) return parsed;

  const data: unknown[] = parsed;
  const cache = new Map<number, unknown>();

  function hydrate(index: number): unknown {
    if (index === -1) return undefined;
    if (index === -2) return Number.NaN;
    if (index === -3) return Number.POSITIVE_INFINITY;
    if (index === -4) return Number.NEGATIVE_INFINITY;
    if (index === -5) return -0;
    if (index < 0) return undefined;
    if (cache.has(index)) return cache.get(index);

    const val = data[index];
    if (val === null || typeof val !== "object") {
      cache.set(index, val);
      return val;
    }

    if (Array.isArray(val)) {
      if (val[0] === "Date") {
        const iso = new Date(val[1] as string | number).toISOString();
        cache.set(index, iso);
        return iso;
      }
      if (val[0] === "Promise") {
        const chunkId = String(hydrate(val[1] as number));
        const resolved = chunks ? chunks[chunkId] : undefined;
        cache.set(index, resolved);
        return resolved;
      }
      if (val[0] === "Set") {
        const arr: unknown[] = [];
        cache.set(index, arr);
        for (let i = 1; i < val.length; i += 1) {
          arr.push(hydrate(val[i] as number));
        }
        return arr;
      }
      if (val[0] === "Map") {
        const obj: Record<string, unknown> = {};
        cache.set(index, obj);
        for (let i = 1; i < val.length; i += 2) {
          const key = String(hydrate(val[i] as number));
          obj[key] = hydrate(val[i + 1] as number);
        }
        return obj;
      }
      if (val[0] === "RegExp") {
        cache.set(index, val[1]);
        return val[1];
      }

      const arr: unknown[] = [];
      cache.set(index, arr);
      for (const itemIdx of val) {
        arr.push(hydrate(itemIdx as number));
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    cache.set(index, obj);
    for (const [k, vIdx] of Object.entries(val as Record<string, unknown>)) {
      obj[k] = typeof vIdx === "number" ? hydrate(vIdx) : vIdx;
    }
    return obj;
  }

  return hydrate(0);
}

export interface SvelteKitPayload {
  redirectLocation?: string;
  root: Record<string, unknown>;
  chunks: Record<string, unknown>;
}

export function parseSvelteKitNdjson(text: string): SvelteKitPayload {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error("Empty upstream payload");
  }

  const first = JSON.parse(lines[0]) as {
    type?: string;
    location?: string;
    nodes?: Array<{ type?: string; data?: unknown }>;
  };

  if (first.type === "redirect" && first.location) {
    return { redirectLocation: first.location, root: {}, chunks: {} };
  }

  const chunks: Record<string, unknown> = {};
  for (const line of lines.slice(1)) {
    try {
      const parsed = JSON.parse(line) as {
        type?: string;
        id?: number | string;
        data?: unknown;
      };
      if (parsed.type === "chunk" && parsed.id !== undefined) {
        chunks[String(parsed.id)] = unflattenDevalue(parsed.data);
      }
    } catch {
      // Ignore malformed trailing lines
    }
  }

  const nodes = first.nodes ?? [];
  const lastDataNode = [...nodes]
    .reverse()
    .find((n) => n?.type === "data" && n.data != null);
  const root = (
    lastDataNode ? unflattenDevalue(lastDataNode.data, chunks) : {}
  ) as Record<string, unknown>;

  return { root, chunks };
}
