const SPOTIFY_API = "https://api.spotify.com/v1";

/**
 * 전역 rate limit 쿨다운 — 429 발생 시 모든 요청을 일시 중단
 */
let _cooldownUntil = 0;
let _queue: Promise<void> = Promise.resolve();

export function spotifyFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const job = _queue.then(() => _spotifyFetchInner(url, options));
  _queue = job.then(
    () => new Promise((r) => setTimeout(r, 100)),
    () => new Promise((r) => setTimeout(r, 100)),
  );
  return job;
}

async function _spotifyFetchInner(url: string, options: RequestInit): Promise<Response> {
  // 쿨다운 중이면 대기 후 시도 (즉시 실패 대신)
  const cooldownRemaining = _cooldownUntil - Date.now();
  if (cooldownRemaining > 0) {
    await new Promise((r) => setTimeout(r, Math.min(cooldownRemaining, 3000)));
  }

  const res = await fetch(url, options);
  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get("Retry-After") ?? "3", 10);
    _cooldownUntil = Date.now() + retryAfter * 1000;
    // 1회 재시도
    await new Promise((r) => setTimeout(r, Math.min(retryAfter * 1000, 3000)));
    const retry = await fetch(url, options);
    if (retry.status !== 429) return retry;
    return new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 });
  }
  return res;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    images: { url: string; width: number; height: number }[];
  };
  duration_ms: number;
  preview_url: string | null;
  uri: string;
  external_urls: { spotify: string };
}

export interface RecommendationParams {
  seed_genres: string[];
  target_energy?: number;
  target_valence?: number;
  target_danceability?: number;
  target_tempo?: number;
  limit?: number;
  year_range?: string; // e.g. "2020-2029"
}

/**
 * Spotify Recommendations API가 2024년 11월부터 폐지되어
 * Search API를 사용하여 장르 기반 추천을 구현합니다.
 * 각 장르별로 검색하고 결과를 섞어서 반환합니다.
 */
export async function getRecommendations(
  accessToken: string,
  params: RecommendationParams
): Promise<{ tracks: SpotifyTrack[]; debugLog: string[] }> {
  const limit = params.limit ?? 20;
  const genres = params.seed_genres.slice(0, 5);
  const debugLog: string[] = [];
  const trackMap = new Map<string, SpotifyTrack>();

  async function search(q: string) {
    const query = new URLSearchParams({
      q,
      type: "track",
      limit: "10",
      market: "KR",
    });

    const res = await spotifyFetch(`${SPOTIFY_API}/search?${query}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const body = await res.text();
      debugLog.push(`q="${q}" status=${res.status} err=${body.slice(0, 100)}`);
      return;
    }

    const data = await res.json();
    const tracks: SpotifyTrack[] = data.tracks?.items ?? [];
    debugLog.push(`q="${q}" → ${tracks.length} tracks`);
    for (const track of tracks) {
      if (!trackMap.has(track.id)) {
        trackMap.set(track.id, track);
      }
    }
  }

  // year filter (Spotify search supports year:YYYY-YYYY)
  const yearFilter = params.year_range ? ` year:${params.year_range}` : "";

  // 1차: 장르 OR 결합 검색 (1번의 API 호출)
  const genreQuery = genres.map((g) => `genre:${g}`).join(" OR ") + yearFilter;
  await search(genreQuery);

  // 2차: 부족하면 키워드 OR 결합 검색 (1번의 API 호출)
  if (trackMap.size < 5) {
    const keywordQuery = genres.join(" OR ") + yearFilter;
    await search(keywordQuery);
  }

  // 결과를 셔플해서 다양성 확보
  const { shuffle } = await import("@/lib/utils");
  const allTracks = shuffle(Array.from(trackMap.values()));

  return { tracks: allTracks.slice(0, limit), debugLog };
}

/** Spotify API 응답에서 SpotifyTrack 추출 (서버 사이드 공통 유틸) */
export function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  const track = item?.track ?? item?.item ?? item;
  if (!track?.id || !track?.uri || !track?.name || track.is_local) return null;

  return {
    id: track.id,
    name: track.name,
    artists: (track.artists ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
    })),
    album: {
      id: track.album?.id ?? "",
      name: track.album?.name ?? "",
      images: track.album?.images ?? [],
    },
    duration_ms: track.duration_ms ?? 0,
    preview_url: track.preview_url ?? null,
    uri: track.uri,
    external_urls: track.external_urls ?? {},
    added_at: item?.added_at,
  };
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTotalDuration(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (hours > 0) return `약 ${hours}시간 ${minutes}분`;
  return `${minutes}분`;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}
