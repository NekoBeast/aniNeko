import { notFound } from "next/navigation";
import { ANIME_CATALOG, getAnimeBySlug } from "@/lib/anime-data";
import WatchClient from "@/components/WatchClient";

export function generateStaticParams() {
  return ANIME_CATALOG.map((anime) => ({ slug: anime.slug }));
}

export default async function WatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const anime = getAnimeBySlug(slug);

  if (!anime) {
    notFound();
  }

  const related = ANIME_CATALOG.filter((item) => item.slug !== anime.slug).slice(0, 4);

  return <WatchClient anime={anime} related={related} />;
}
