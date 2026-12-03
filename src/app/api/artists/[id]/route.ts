import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분
// Spotify가 검색·아티스트 앨범 목록의 limit을 10으로 제한한다 (2026년 개발 모드 API 변경)
const SPOTIFY_MAX_LIMIT = 10;
// 앨범 페이지를 무한정 따라가지 않도록 상한 (10개씩 최대 10번 호출)
const MAX_ALBUMS = 100;
// top-tracks가 403이면 프로세스가 살아 있는 동안 다시 부르지 않는다
let _topTracksForbidden = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isSpotifyId(id)) {
    return NextResponse.json({ error: "Invalid artist id" }, { status: 400 });
  }

  const cacheKey = `artist:${id}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const headers = { Authorization: `Bearer ${auth.accessToken}` };

  try {
    // artist 정보 + top-tracks 병렬 호출 (독립 데이터)
    const [artistRes, topTracksRes] = await Promise.all([
      spotifyFetch(`${SPOTIFY_API}/artists/${id}`, { headers }),
      _topTracksForbidden
        ? Promise.resolve(null)
        : spotifyFetch(`${SPOTIFY_API}/artists/${id}/top-tracks?market=KR`, { headers }),
    ]);

    if (!artistRes.ok) {
      return NextResponse.json({ error: "Failed to fetch artist" }, { status: artistRes.status });
    }

    const artistData = await artistRes.json();
    const artist = {
      id: artistData.id,
      name: artistData.name,
      images: artistData.images ?? [],
      genres: artistData.genres ?? [],
      followers: artistData.followers?.total ?? 0,
      popularity: artistData.popularity ?? 0,
    };

    const mapTrack = (t: any) => ({
      id: t.id,
      name: t.name,
      artists: (t.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
      album: {
        id: t.album?.id ?? "",
        name: t.album?.name ?? "",
        images: t.album?.images ?? [],
      },
      duration_ms: t.duration_ms ?? 0,
      preview_url: t.preview_url ?? null,
      uri: t.uri,
      external_urls: t.external_urls ?? {},
    });

    let topTracks: any[] = [];
    if (topTracksRes?.ok) {
      const topData = await topTracksRes.json();
      topTracks = (topData.tracks ?? []).map(mapTrack);
    } else {
      // top-tracks는 Spotify 개발 모드 앱에서 403 — 이후 요청에서는 건너뛴다
      if (topTracksRes?.status === 403) _topTracksForbidden = true;
      // 폴백: 아티스트 이름으로 곡 검색 (검색 limit 최대값은 10)
      const q = encodeURIComponent(`artist:"${artist.name}"`);
      const searchRes = await spotifyFetch(
        `${SPOTIFY_API}/search?q=${q}&type=track&limit=${SPOTIFY_MAX_LIMIT}&market=KR`,
        { headers },
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        topTracks = (searchData.tracks?.items ?? [])
          // 이름이 비슷한 다른 아티스트의 곡 제외
          .filter((t: any) => (t?.artists ?? []).some((a: any) => a.id === id))
          .map(mapTrack);
      }
    }

    // 앨범 목록: Spotify가 limit을 10까지만 허용한다 (그 이상은 400 Invalid limit).
    // 첫 페이지로 전체 개수를 알아낸 뒤 나머지 페이지를 이어서 가져온다.
    const mapAlbum = (a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      release_date: a.release_date ?? "",
      total_tracks: a.total_tracks ?? 0,
      album_type: a.album_type ?? "album",
      album_group: a.album_group ?? a.album_type ?? "album",
    });
    const albumsUrl = (offset: number) =>
      `${SPOTIFY_API}/artists/${id}/albums?include_groups=album,single,compilation&limit=${SPOTIFY_MAX_LIMIT}&offset=${offset}&market=KR`;

    let albums: any[] = [];
    let albumsComplete = false;
    const firstRes = await spotifyFetch(albumsUrl(0), { headers });
    if (firstRes.ok) {
      const firstData = await firstRes.json();
      albums = (firstData.items ?? []).map(mapAlbum);
      const total = Math.min(typeof firstData.total === "number" ? firstData.total : albums.length, MAX_ALBUMS);

      const offsets: number[] = [];
      for (let offset = SPOTIFY_MAX_LIMIT; offset < total; offset += SPOTIFY_MAX_LIMIT) offsets.push(offset);
      const pages = await Promise.all(offsets.map((offset) => spotifyFetch(albumsUrl(offset), { headers })));
      albumsComplete = true;
      for (const pageRes of pages) {
        if (!pageRes.ok) {
          albumsComplete = false; // 일부 페이지 실패 (rate limit 등) — 불완전한 목록은 캐시하지 않는다
          continue;
        }
        const pageData = await pageRes.json();
        albums.push(...(pageData.items ?? []).map(mapAlbum));
      }

      // 중복 제거 후 최신순 정렬
      const seen = new Set<string>();
      albums = albums.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
      albums.sort((a, b) => (b.release_date ?? "").localeCompare(a.release_date ?? ""));
    }

    const result = { artist, topTracks, albums };
    // 데이터가 제대로 있을 때만 캐시
    if (albumsComplete && (topTracks.length > 0 || albums.length > 0)) {
      setCache(cacheKey, result, CACHE_TTL);
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[artists] Error:", err);
    return NextResponse.json({ error: "Failed to fetch artist" }, { status: 500 });
  }
}
