export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export function extractSpotifyEmbedUrl(url: string): string | null {
  if (!url) return null;
  const m = url
    .trim()
    .match(/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/);
  if (!m) return null;
  return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`;
}

export function detectSongUrlMode(
  url: string
): "youtube" | "spotify" | "unknown" {
  if (extractYouTubeId(url)) return "youtube";
  if (extractSpotifyEmbedUrl(url)) return "spotify";
  return "unknown";
}
