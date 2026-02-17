const SPOTIFY_API = "https://api.spotify.com/v1";

/** Spotify API fetch with automatic 429 retry (up to 3 times) */
export async function spotifyFetch(url: string, options: RequestInit = {}): Promise<Response> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, options);
    if (res.status === 429) {
      const retryAfter = parseInt(res.headers.get("Retry-After") ?? "1", 10);
      const waitMs = Math.max(retryAfter, 1) * 1000;
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    return res;
  }
  return fetch(url, options);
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
}

/**
 * Spotify Recommendations API가 2024년 11월부터 폐지되어
 * Search API를 사용하여 장르 기반 추천을 구현합니다.
 * 각 장르별로 검색하고 결과를 섞어서 반환합니다.
 */
export async function getRecommendations(
  accessToken: string,
  params: RecommendationParams
): Promise<SpotifyTrack[]> {
  const limit = params.limit ?? 20;
  const genres = params.seed_genres.slice(0, 5);

  // 개발 모드 앱은 Search limit 최대 10 (2026년 2월 변경)
  const trackMap = new Map<string, SpotifyTrack>();

  for (const genre of genres) {
    const query = new URLSearchParams({
      q: `genre:${genre}`,
      type: "track",
      limit: "10",
      market: "KR",
    });

    const res = await fetch(`${SPOTIFY_API}/search?${query}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error(`[spotify] Search API error for genre "${genre}":`, res.status, errorBody);
      continue;
    }

    const data = await res.json();
    const tracks: SpotifyTrack[] = data.tracks?.items ?? [];

    for (const track of tracks) {
      if (!trackMap.has(track.id)) {
        trackMap.set(track.id, track);
      }
    }
  }

  // 결과를 셔플해서 다양성 확보
  const allTracks = Array.from(trackMap.values());
  for (let i = allTracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allTracks[i], allTracks[j]] = [allTracks[j], allTracks[i]];
  }

  return allTracks.slice(0, limit);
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
