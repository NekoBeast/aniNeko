/** @type {import("next").NextConfig} */
const nextConfig = {
  output: "export",
  basePath:
    process.env.GITHUB_PAGES === "true"
      ? `/${process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "aniNeko"}`
      : undefined,
  trailingSlash: true,
  experimental: {
    agentFeedback: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "s4.anilist.co" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "artworks.thetvdb.com" },
      { protocol: "https", hostname: "cdn.myanimelist.net" },
      { protocol: "https", hostname: "media.kitsu.app" },
      { protocol: "https", hostname: "media.kitsu.io" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
