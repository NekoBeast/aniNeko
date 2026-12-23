# aniNeko

An open-source (MIT) anime streaming web application built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **HLS.js** — ready for anyone to clone, self-host, or extend with zero API keys required.

## Features

- **Home Spotlight & Discovery**: Auto-rotating spotlight hero with trailer modal, latest Sub & Dub episode releases, Most Popular, Highest Rated, Top Airing, and Upcoming rails.
- **Full Search & Catalog Filtering (`/browse`)**: Keyword search, genre chips, format (`TV`, `MOVIE`, `OVA`, `ONA`), status, sort order, Sub/Dub filter, and cursor pagination.
- **Theater-Grade HLS Player (`/watch/[id]`)**:
  - Powered by `hls.js` with built-in `/api/proxy/hls` and `/api/proxy/subtitle` routes to handle CORS, `Referer`/`Origin` headers, and `.srt` → `.vtt` conversion seamlessly.
  - **SoftSub / HardSub / Dub** track switching and multi-server automatic failover.
  - Quality selector (`Auto`, `1080p`, `720p`, etc.), WebVTT subtitle switcher, playback speed (`0.5x`–`2x`), Theater Mode, and keyboard shortcuts (`Space`, `←/→`, `F`, `M`, `S`, `N`).
  - Dynamic **Skip Intro / Skip Outro** button (and optional Auto-Skip) from episode `skipTimes`.
  - Auto-Next Episode countdown and automatic resume from `localStorage`.
- **Weekly Simulcast Schedule (`/schedule`)**: Live 7-day airing schedule from **AniList GraphQL** rendered in your local timezone with one-click stream resolution.
- **Privacy-First Library (`/watchlist`)**: Local Watchlist, Continue Watching, and Watch History stored in `localStorage` with JSON export/import backup.

## Open-Source Data & API Sources

aniNeko fetches live data directly from public open-source anime endpoints without requiring any private API keys or storing video files:

- **Streaming & Catalog Upstream**: `miruro.cx` (the open-source upstream ecosystem used by `ani-cli`), parsed via SvelteKit `__data.json` NDJSON streams.
- **Weekly Airing Schedule**: [AniList GraphQL API](https://graphql.anilist.co).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Deploy with GitHub Actions

This app uses Next.js API routes and request-time rendering, so it needs a Next.js server host; GitHub Pages only serves static files. The included GitHub Actions workflow builds on pushes and pull requests to `main`, and deploys production pushes to Vercel.

To enable deployment:

1. Create a Vercel project for this app. If you also connect it to Vercel's Git integration, disable automatic production deployments to avoid deploying twice.
2. Create a Vercel access token and add these repository Actions secrets under **Settings → Secrets and variables → Actions**:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
3. Push to `main`, or run **Build and deploy to Vercel** from the Actions tab.

Pull requests run the build check but do not deploy.

### Environment Variables

All defaults work out of the box. Optionally copy `.env.example` to `.env.local` to customize the upstream base URL:

```env
ANINEKO_UPSTREAM_BASE=https://miruro.cx
```

## Built-in REST API Endpoints

You can also consume aniNeko's normalized JSON endpoints directly:

- `GET /api/health` — Service and upstream status
- `GET /api/anime/home` — Hero spotlight, latest Sub/Dub releases, rails, top airing, upcoming
- `GET /api/anime/search?q=Frieren&genres=Fantasy&sort=SCORE_DESC` — Search & filter catalog
- `GET /api/anime/watch/[id]?ep=1` — Anime metadata, episodes, stream servers, subtitles, and skip timestamps
- `GET /api/anime/schedule` — 7-day AniList airing schedule
- `GET /api/proxy/hls?url=...&ref=...&org=...` — HLS playlist & segment proxy
- `GET /api/proxy/subtitle?url=...&ref=...&org=...` — WebVTT / SRT subtitle proxy

## Disclaimer

aniNeko does not host, upload, or store any video or media files on its own servers. All metadata and streams are resolved on demand from publicly available third-party open-source endpoints.

## License

[MIT](./LICENSE)
# aniNeko
# aniNeko
