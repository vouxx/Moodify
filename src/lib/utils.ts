/** Fisher-Yates 셔플 */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 앨범 이미지 URL 추출 */
export function getAlbumImage(
  images: { url: string }[],
  size: "small" | "large" = "large"
): string {
  if (!images?.length) return "";
  return size === "small"
    ? images[images.length - 1]?.url ?? images[0].url
    : images[0].url;
}

/** 장르 분포 계산 (아티스트 배열 → 장르별 카운트) */
export function calcGenreDistribution(
  artists: { genres?: string[] }[],
  limit = 15
): { genre: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const artist of artists) {
    for (const genre of artist.genres ?? []) {
      counts[genre] = (counts[genre] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([genre, count]) => ({ genre, count }));
}
