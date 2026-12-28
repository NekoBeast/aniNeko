export interface Episode {
  number: number;
  title: string;
  duration: string;
  videoUrl: string;
  synopsis: string;
}

export interface AnimeItem {
  slug: string;
  title: string;
  japaneseTitle: string;
  description: string;
  genres: string[];
  year: number;
  rating: number;
  status: "Completed" | "Ongoing";
  studio: string;
  license: string;
  accentColor: string;
  gradient: string;
  bannerGradient: string;
  badge: string;
  featured?: boolean;
  trending?: boolean;
  episodes: Episode[];
}

export const GENRES = [
  "All",
  "Action",
  "Fantasy",
  "Sci-Fi",
  "Adventure",
  "Comedy",
  "Drama",
] as const;

export const ANIME_CATALOG: AnimeItem[] = [
  {
    slug: "sintel-chronicles",
    title: "Sintel",
    japaneseTitle: "シンテル",
    description:
      "A lone wanderer crosses frozen peaks and burning wastelands in search of her lost dragon companion, Scales. An acclaimed open-source fantasy short brought to life by the Blender Institute.",
    genres: ["Fantasy", "Adventure", "Drama"],
    year: 2010,
    rating: 9.2,
    status: "Completed",
    studio: "Blender Institute",
    license: "CC BY 3.0",
    accentColor: "#ec4899",
    gradient: "linear-gradient(135deg, #3b0764 0%, #9d174d 55%, #f59e0b 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(157, 23, 77, 0.55) 55%, rgba(245, 158, 11, 0.25) 100%)",
    badge: "FEATURED",
    featured: true,
    trending: true,
    episodes: [
      {
        number: 1,
        title: "The Search Begins",
        duration: "14:48",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
        synopsis:
          "Sintel travels across the desert and remembers the day she befriended a wounded baby dragon in the city.",
      },
      {
        number: 2,
        title: "Keeper of the Peaks (Recap Cut)",
        duration: "14:48",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
        synopsis:
          "Guided by a shaman, Sintel climbs the treacherous northern mountains to face the creature waiting inside the cave.",
      },
    ],
  },
  {
    slug: "tears-of-steel",
    title: "Tears of Steel",
    japaneseTitle: "鋼の涙",
    description:
      "In a futuristic Amsterdam overrun by rogue machines, a team of warriors and scientists attempts to alter the past and save humanity from extinction.",
    genres: ["Sci-Fi", "Action", "Drama"],
    year: 2012,
    rating: 8.8,
    status: "Completed",
    studio: "Blender Foundation",
    license: "CC BY 3.0",
    accentColor: "#38bdf8",
    gradient: "linear-gradient(135deg, #0c4a6e 0%, #1e1b4b 55%, #38bdf8 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(12, 74, 110, 0.7) 55%, rgba(56, 189, 248, 0.25) 100%)",
    badge: "SCI-FI",
    trending: true,
    episodes: [
      {
        number: 1,
        title: "Bridge at Dawn",
        duration: "12:14",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
        synopsis:
          "Thom and Celia's final confrontation echoes forty years later as the last resistance prepares a desperate memory jump.",
      },
      {
        number: 2,
        title: "Operation Old Bridge",
        duration: "12:14",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
        synopsis:
          "The squad defends the bridge perimeter while the neural link activates over the ruined skyline.",
      },
    ],
  },
  {
    slug: "big-buck-bunny",
    title: "Big Buck Bunny",
    japaneseTitle: "ビッグ・バック・バニー",
    description:
      "A giant, gentle rabbit tries to enjoy a peaceful spring morning in the forest, until three mischievous rodents push his patience far past the breaking point.",
    genres: ["Comedy", "Adventure"],
    year: 2008,
    rating: 8.5,
    status: "Completed",
    studio: "Peach Open Movie",
    license: "CC BY 3.0",
    accentColor: "#10b981",
    gradient: "linear-gradient(135deg, #064e3b 0%, #15803d 55%, #84cc16 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(6, 78, 59, 0.75) 55%, rgba(132, 204, 22, 0.25) 100%)",
    badge: "CLASSIC",
    trending: true,
    episodes: [
      {
        number: 1,
        title: "Forest Peacekeeper",
        duration: "09:56",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        synopsis:
          "After a morning prank goes too far, Bunny devises an elaborate slapstick payback across the meadow.",
      },
    ],
  },
  {
    slug: "elephants-dream",
    title: "Elephants Dream",
    japaneseTitle: "エレファンツ・ドリーム",
    description:
      "Two travelers, Proog and Emo, wander through an infinite, shifting mechanical world where perception and reality continuously fracture around them.",
    genres: ["Sci-Fi", "Fantasy", "Drama"],
    year: 2006,
    rating: 8.1,
    status: "Completed",
    studio: "Orange Open Movie",
    license: "CC BY 2.5",
    accentColor: "#a78bfa",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #6366f1 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(76, 29, 149, 0.7) 55%, rgba(99, 102, 241, 0.25) 100%)",
    badge: "FIRST OPEN MOVIE",
    trending: true,
    episodes: [
      {
        number: 1,
        title: "The Machine Awakens",
        duration: "10:53",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        synopsis:
          "Proog leads Emo deeper into the surreal clockwork corridors, insisting the machine is alive.",
      },
    ],
  },
  {
    slug: "blaze-escape",
    title: "Blaze Escape",
    japaneseTitle: "ブレイズ・エスケープ",
    description:
      "High-octane action unfolds as an underground courier races against dusk through neon canyons and collapsing ruins to deliver an encrypted core.",
    genres: ["Action", "Adventure"],
    year: 2024,
    rating: 8.4,
    status: "Ongoing",
    studio: "OpenAnime Collective",
    license: "CC BY 4.0",
    accentColor: "#f97316",
    gradient: "linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #fbbf24 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(194, 65, 12, 0.65) 55%, rgba(251, 191, 36, 0.2) 100%)",
    badge: "HD 1080P",
    episodes: [
      {
        number: 1,
        title: "Ignition Sequence",
        duration: "08:20",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        synopsis: "A sudden ambush forces the courier off the main highway into the ember gorge.",
      },
      {
        number: 2,
        title: "Escape Velocity",
        duration: "09:15",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        synopsis: "With drones closing in, the only way out is a daring jump over the canyon ridge.",
      },
    ],
  },
  {
    slug: "joyride-horizon",
    title: "Joyride Horizon",
    japaneseTitle: "ジョイライド・ホライゾン",
    description:
      "Two carefree friends take a restored vintage cruiser on an endless coastal road trip, chasing sunsets, arcade stops, and summer memories.",
    genres: ["Comedy", "Adventure", "Drama"],
    year: 2025,
    rating: 8.0,
    status: "Ongoing",
    studio: "IndieReel Studio",
    license: "CC BY 4.0",
    accentColor: "#f43f5e",
    gradient: "linear-gradient(135deg, #881337 0%, #e11d48 55%, #fb7185 100%)",
    bannerGradient:
      "linear-gradient(120deg, #09090f 0%, rgba(225, 29, 72, 0.6) 55%, rgba(251, 113, 133, 0.22) 100%)",
    badge: "NEW",
    episodes: [
      {
        number: 1,
        title: "Coastal Drift",
        duration: "06:40",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        synopsis: "Packing only a cassette player and a paper map, they leave the city lights behind.",
      },
      {
        number: 2,
        title: "Meltdown Arcade",
        duration: "07:12",
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        synopsis: "A friendly tournament at a seaside arcade turns into an unexpectedly fierce rivalry.",
      },
    ],
  },
];

export function getAnimeBySlug(slug: string): AnimeItem | undefined {
  return ANIME_CATALOG.find((item) => item.slug === slug);
}

export function getFeaturedAnime(): AnimeItem {
  return ANIME_CATALOG.find((item) => item.featured) ?? ANIME_CATALOG[0];
}
