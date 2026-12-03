import { spotifyFetch, extractTrack, enrichArtistGenres } from "@/lib/spotify";
import { getSharedCache, setSharedCache } from "@/lib/cache";
import { getPlaylistFallback } from "@/lib/playlistFallback";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const BASE_CACHE_TTL = 30 * 60 * 1000; // 30분

export interface PlaylistProfile {
  topGenres: string[];
  topArtistNames: string[];
  totalTracks: number;
}

export interface ForYouBaseData {
  recentTracks: (SpotifyTrack & { played_at?: string })[];
  recentIds: string[];
  topArtists: { id: string; name: string; genres: string[] }[];
  genreCount: Record<string, number>;
  sortedGenres: string[];
  playlistProfile?: PlaylistProfile;
}

// in-flight 요청 중복 방지
const inflightMap = new Map<string, Promise<ForYouBaseData>>();

export async function getForYouBase(accessToken: string, userId: string): Promise<ForYouBaseData> {
  const cacheKey = `for-you-base:${userId}`;
  const cached = await getSharedCache<ForYouBaseData>(cacheKey, BASE_CACHE_TTL);
  if (cached) return cached;

  // 같은 유저의 동시 요청 방지
  const inflight = inflightMap.get(cacheKey);
  if (inflight) return inflight;

  const promise = fetchBase(accessToken, userId);
  inflightMap.set(cacheKey, promise);

  try {
    const result = await promise;
    await setSharedCache(cacheKey, result, BASE_CACHE_TTL);
    return result;
  } finally {
    inflightMap.delete(cacheKey);
  }
}

async function fetchBase(accessToken: string, userId: string): Promise<ForYouBaseData> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const [recentRes, topArtistsRes] = await Promise.all([
    spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=50`, { headers }),
    spotifyFetch(`${SPOTIFY_API}/me/top/artists?limit=20&time_range=medium_term`, { headers }),
  ]);

  // recently-played
  let recentTracks: (SpotifyTrack & { played_at?: string })[] = [];
  if (recentRes.ok) {
    const data = await recentRes.json();
    const seen = new Set<string>();
    for (const item of data.items ?? []) {
      const track = extractTrack(item);
      if (track && !seen.has(track.id)) {
        seen.add(track.id);
        recentTracks.push({ ...track, played_at: item.played_at });
      }
    }
  }

  // top artists + genres
  let topArtists: { id: string; name: string; genres: string[] }[] = [];
  const genreCount: Record<string, number> = {};

  if (topArtistsRes.ok) {
    const topData = await topArtistsRes.json();
    topArtists = (topData.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name ?? "",
      genres: a.genres ?? [],
    }));

    // 장르가 비어있으면 enrichArtistGenres로 보충 (batch → search → MusicBrainz)
    await enrichArtistGenres(topArtists, headers, 8);
  }

  // 장르 집계
  for (const artist of topArtists) {
    for (const genre of artist.genres) {
      genreCount[genre] = (genreCount[genre] ?? 0) + 1;
    }
  }

  // 플레이리스트에서 항상 보충 (primary source로 승격)
  let playlistProfile: PlaylistProfile | undefined;
  const fallback = await getPlaylistFallback(accessToken, userId);
  if (fallback) {
    // 플레이리스트 프로필 생성
    playlistProfile = {
      topGenres: fallback.sortedGenres.slice(0, 5),
      topArtistNames: fallback.artists
        .filter((a) => a.genres.length > 0)
        .slice(0, 10)
        .map((a) => a.name),
      totalTracks: fallback.tracks.length,
    };

    // 기존 아티스트의 빈 장르 업데이트
    const fallbackMap = new Map(fallback.artists.map((a) => [a.id, a.genres]));
    for (const artist of topArtists) {
      if (artist.genres.length === 0 && fallbackMap.has(artist.id)) {
        artist.genres = fallbackMap.get(artist.id)!;
        for (const genre of artist.genres) {
          genreCount[genre] = (genreCount[genre] ?? 0) + 1;
        }
      }
    }
    // 새 아티스트 추가 (플레이리스트 장르는 0.5배 가중치)
    const existingIds = new Set(topArtists.map((a) => a.id));
    for (const a of fallback.artists) {
      if (!existingIds.has(a.id) && a.genres.length > 0) {
        topArtists.push(a);
        existingIds.add(a.id);
        for (const genre of a.genres) {
          genreCount[genre] = (genreCount[genre] ?? 0) + 0.5;
        }
      }
    }
    // recentTracks도 보충
    if (recentTracks.length < 5) {
      const existingTrackIds = new Set(recentTracks.map((t) => t.id));
      for (const t of fallback.tracks) {
        if (!existingTrackIds.has(t.id)) {
          recentTracks.push(t);
          existingTrackIds.add(t.id);
        }
        if (recentTracks.length >= 50) break;
      }
    }
  }

  const sortedGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([g]) => g);

  const recentIds = recentTracks.map((t) => t.id);

  return {
    recentTracks,
    recentIds,
    topArtists,
    genreCount,
    sortedGenres,
    playlistProfile,
  };
}

// topTracksLong은 별도 캐시
export async function getTopTracksLong(accessToken: string, userId: string): Promise<SpotifyTrack[]> {
  const cacheKey = `for-you-toptracks:${userId}`;
  const cached = await getSharedCache<SpotifyTrack[]>(cacheKey, BASE_CACHE_TTL);
  if (cached) return cached;

  const headers = { Authorization: `Bearer ${accessToken}` };
  const res = await spotifyFetch(`${SPOTIFY_API}/me/top/tracks?limit=50&time_range=long_term`, { headers });

  let tracks: SpotifyTrack[] = [];
  if (res.ok) {
    const data = await res.json();
    tracks = (data.items ?? [])
      .map((item: any) => extractTrack(item))
      .filter(Boolean) as SpotifyTrack[];
  }

  // 부족하면 플레이리스트에서 보충
  if (tracks.length < 10) {
    const fallback = await getPlaylistFallback(accessToken, userId);
    if (fallback) {
      const existingIds = new Set(tracks.map((t) => t.id));
      for (const t of fallback.tracks) {
        if (!existingIds.has(t.id)) { tracks.push(t); existingIds.add(t.id); }
        if (tracks.length >= 50) break;
      }
    }
  }

  if (tracks.length > 0) {
    await setSharedCache(cacheKey, tracks, 30 * 60 * 1000);
  }
  return tracks;
}
