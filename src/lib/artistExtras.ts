/**
 * Spotify가 응답에서 뺀 아티스트 정보를 키가 필요 없는 공개 API로 보충한다.
 * 모두 "있으면 좋은" 정보라 실패하면 빈 값으로 넘어간다 (아티스트 페이지를 막지 않는다).
 */

const DEEZER_API = "https://api.deezer.com";
const TIMEOUT_MS = 3000;

export type RelatedArtistInfo = { name: string; image: string | null };

async function fetchJson(url: string): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    // Deezer는 오류도 200으로 주고 본문에 error를 담는다
    return data?.error ? null : data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const normalize = (s: string) => s.trim().toLowerCase();

/**
 * 비슷한 아티스트 (Deezer). 이름이 정확히 일치하는 아티스트를 찾았을 때만 돌려준다
 * (이름이 비슷한 다른 아티스트의 연관 목록을 보여 주지 않도록).
 */
export async function getRelatedArtists(artistName: string, limit = 8): Promise<RelatedArtistInfo[]> {
  const name = normalize(artistName);
  if (!name) return [];

  const search = await fetchJson(`${DEEZER_API}/search/artist?q=${encodeURIComponent(artistName)}&limit=5`);
  const candidates: any[] = (search?.data ?? []).filter((a: any) => normalize(a?.name ?? "") === name);
  if (candidates.length === 0) return [];
  // 동명이인이면 팬이 가장 많은 쪽
  candidates.sort((a, b) => (b.nb_fan ?? 0) - (a.nb_fan ?? 0));
  const deezerId = candidates[0].id;
  if (typeof deezerId !== "number") return [];

  const related = await fetchJson(`${DEEZER_API}/artist/${deezerId}/related?limit=${limit}`);
  return ((related?.data ?? []) as any[])
    .filter((a) => typeof a?.name === "string" && a.name)
    .slice(0, limit)
    .map((a) => ({
      name: a.name as string,
      image: typeof a.picture_medium === "string" && a.picture_medium.startsWith("https://") ? a.picture_medium : null,
    }));
}
