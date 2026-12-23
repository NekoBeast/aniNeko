# aniNeko

An open-source (MIT) anime discovery and watchlist app built with **Next.js 16**, **React 19**, and **Tailwind CSS v4**.

## Features

- **Home Spotlight & Discovery**: Auto-rotating AniList spotlight hero with trailer modal, Most Popular, Highest Rated, Top Airing, and Upcoming rails.
- **Catalog Search & Filtering (`/browse`)**: Search AniList by keyword, genre, format (`TV`, `MOVIE`, `OVA`, `ONA`), status, and sort order.
- **Weekly Simulcast Schedule (`/schedule`)**: Live 7-day airing schedule from **AniList GraphQL** rendered in your local timezone.
- **Privacy-First Library (`/watchlist`)**: Local watchlist and imported history stored in `localStorage` with JSON export/import backup.

> GitHub Pages is static hosting. This deployment provides catalog discovery, trailers, schedule, and local watchlist features; video playback and server-backed API/proxy routes are not available.

## Open-Source Data & API Sources

aniNeko fetches live anime metadata directly from the public AniList GraphQL API without requiring private API keys:

- **Catalog & Weekly Airing Schedule**: [AniList GraphQL API](https://graphql.anilist.co)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
```

The static site is generated in `out/`.

### Deploy to GitHub Pages

The GitHub Actions workflow builds the static site and deploys it to GitHub Pages on pushes to `main`. Pull requests run the build without deploying.

In **Repository Settings → Pages**, set the source to **GitHub Actions**, then push to `main` or run **Deploy Next.js site to Pages** from the Actions tab. The workflow enables Pages when possible and generates the repository subpath automatically.

## Disclaimer

This static version does not host or play video. Anime metadata is loaded from AniList in the browser.

## License

[MIT](./LICENSE)
# aniNeko
# aniNeko
