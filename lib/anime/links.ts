export function animeDetailsHref(animeId: string | number, episode?: number): string {
  const searchParams = new URLSearchParams({ anime: String(animeId) });
  if (episode) searchParams.set("ep", String(episode));
  return `/watch?${searchParams.toString()}`;
}
