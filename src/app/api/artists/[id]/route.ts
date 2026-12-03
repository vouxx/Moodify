import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch, getMusicBrainzTags } from "@/lib/spotify";
import { getSharedCache, setSharedCache } from "@/lib/cache";
import { getRelatedArtists } from "@/lib/artistExtras";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
// 아티스트 정보는 자주 바뀌지 않고 Spotify 호출이 많이 들어가므로 길게 캐시한다
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6시간
const MIN_TRACKS = 10;
// 곡을 채우려고 수록곡을 조회할 발매작 수 상한 (싱글은 1~2곡뿐이라 2개로는 모자란다)
const MAX_FILL_ALBUMS = 5;
// 외부 보충 정보(장르·비슷한 아티스트)를 못 받았을 때는 짧게만 캐시해 곧 다시 시도한다
const PARTIAL_CACHE_TTL = 10 * 60 * 1000; // 10분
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

  // v3: 곡 채우기 범위 확대 (v2는 6곡만 담긴 결과가 캐시돼 있을 수 있음)
  const cacheKey = `artist:v3:${id}`;
  const cached = await getSharedCache<any>(cacheKey, CACHE_TTL);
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

    // 곡이 적으면 최신 발매작의 수록곡으로 채운다 (검색으로는 몇 곡밖에 나오지 않음)
    if (topTracks.length < MIN_TRACKS && albums.length > 0) {
      const have = new Set(topTracks.map((t) => t.id));
      // 최신 발매작 2개 + 수록곡이 많은 정규 앨범 순으로 조회
      const newest = albums.slice(0, 2);
      const fullAlbums = albums.filter((a) => a.album_type === "album" && !newest.includes(a));
      const rest = albums.filter((a) => !newest.includes(a) && !fullAlbums.includes(a));
      for (const album of [...newest, ...fullAlbums, ...rest].slice(0, MAX_FILL_ALBUMS)) {
        if (topTracks.length >= MIN_TRACKS) break;
        const albumRes = await spotifyFetch(`${SPOTIFY_API}/albums/${album.id}?market=KR`, { headers });
        if (!albumRes.ok) continue;
        const albumData = await albumRes.json();
        for (const t of albumData.tracks?.items ?? []) {
          if (topTracks.length >= MIN_TRACKS) break;
          if (!t?.id || have.has(t.id)) continue;
          have.add(t.id);
          // 앨범 수록곡 응답에는 album 정보가 없어 채워 넣는다
          topTracks.push(mapTrack({ ...t, album: { id: albumData.id, name: albumData.name, images: albumData.images } }));
        }
      }
    }

    // Spotify가 뺀 정보(장르, 비슷한 아티스트)는 공개 API로 보충 — 실패하면 빈 값
    const [extraGenres, relatedArtists] = await Promise.all([
      artist.genres.length > 0 ? Promise.resolve<string[]>([]) : getMusicBrainzTags(artist.name),
      getRelatedArtists(artist.name),
    ]);
    if (artist.genres.length === 0) artist.genres = extraGenres;

    const result = { artist, topTracks, albums, relatedArtists };
    // 데이터가 제대로 있을 때만 캐시
    if (albumsComplete && (topTracks.length > 0 || albums.length > 0)) {
      const extrasMissing = artist.genres.length === 0 || relatedArtists.length === 0;
      await setSharedCache(cacheKey, result, extrasMissing ? PARTIAL_CACHE_TTL : CACHE_TTL);
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[artists] Error:", err);
    return NextResponse.json({ error: "Failed to fetch artist" }, { status: 500 });
  }
}
