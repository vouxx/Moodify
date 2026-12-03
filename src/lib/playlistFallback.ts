import { spotifyFetch, extractTrack, enrichArtistGenres } from "@/lib/spotify";
import { getSharedCache, setSharedCache } from "@/lib/cache";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 30 * 60 * 1000; // 30분 (항상 호출되므로 TTL 확장)
const MAX_PLAYLISTS = 5;
const MAX_TRACKS_PER_PLAYLIST = 50;

export interface PlaylistFallbackData {
  artists: { id: string; name: string; genres: string[] }[];
  genreCount: Record<string, number>;
  sortedGenres: string[];
  tracks: SpotifyTrack[];
}

export async function getPlaylistFallback(
  accessToken: string,
  userId: string,
): Promise<PlaylistFallbackData | null> {
  const cacheKey = `playlist-fallback:${userId}`;
  const cached = await getSharedCache<PlaylistFallbackData>(cacheKey, CACHE_TTL);
  if (cached) return cached;

  const headers = { Authorization: `Bearer ${accessToken}` };

  // 1. 유저 플레이리스트 목록
  const playlistsRes = await spotifyFetch(
    `${SPOTIFY_API}/me/playlists?limit=50`,
    { headers },
  );
  if (!playlistsRes.ok) { return null; }

  const playlistsData = await playlistsRes.json();
  const allPlaylists = playlistsData.items ?? [];
  if (allPlaylists.length === 0) { return null; }

  // 트랙 수 기준 상위 5개 선택
  const sorted = [...allPlaylists]
    .filter((p: any) => {
      const ref = p.tracks ?? p.items;
      const total = typeof ref === "object" ? ref?.total ?? 0 : 0;
      return total > 0;
    })
    .sort((a: any, b: any) => {
      const refA = a.tracks ?? a.items;
      const refB = b.tracks ?? b.items;
      const totalA = typeof refA === "object" ? refA?.total ?? 0 : 0;
      const totalB = typeof refB === "object" ? refB?.total ?? 0 : 0;
      return totalB - totalA;
    })
    .slice(0, MAX_PLAYLISTS);

  if (sorted.length === 0) { return null; }

  // 2. 각 플레이리스트 트랙 병렬 fetch
  const trackResults = await Promise.all(
    sorted.map((p: any) =>
      spotifyFetch(
        `${SPOTIFY_API}/playlists/${p.id}/items?limit=${MAX_TRACKS_PER_PLAYLIST}&market=KR`,
        { headers },
      )
        .then(async (r) => {
          if (!r.ok) return [];
          const d = await r.json();
          return (d.items ?? [])
            .map((item: any) => extractTrack(item))
            .filter(Boolean) as SpotifyTrack[];
        })
        .catch(() => [] as SpotifyTrack[]),
    ),
  );

  // 3. 중복 제거
  const seen = new Set<string>();
  const tracks: SpotifyTrack[] = [];
  for (const batch of trackResults) {
    for (const t of batch) {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        tracks.push(t);
      }
    }
  }

  if (tracks.length === 0) { return null; }

  // 4. 고유 아티스트 추출 (트랙에서 ID + name)
  const artistMap = new Map<string, { id: string; name: string; genres: string[] }>();
  for (const t of tracks) {
    for (const a of t.artists) {
      if (!artistMap.has(a.id)) {
        artistMap.set(a.id, { id: a.id, name: a.name, genres: [] });
      }
    }
  }
  const artists = [...artistMap.values()];

  // 5. 아티스트 장르 보강 (batch → search fallback)
  await enrichArtistGenres(artists, headers, 10);

  // 6. 장르 집계
  const genreCount: Record<string, number> = {};
  for (const artist of artists) {
    for (const genre of artist.genres) {
      genreCount[genre] = (genreCount[genre] ?? 0) + 1;
    }
  }

  const sortedGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([g]) => g);

  const result: PlaylistFallbackData = { artists, genreCount, sortedGenres, tracks };
  await setSharedCache(cacheKey, result, CACHE_TTL);
  return result;
}
