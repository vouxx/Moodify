import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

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
      spotifyFetch(`${SPOTIFY_API}/artists/${id}/top-tracks?market=KR`, { headers }),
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
    if (topTracksRes.ok) {
      const topData = await topTracksRes.json();
      topTracks = (topData.tracks ?? []).map(mapTrack);
    } else {
      // 403 폴백: 아티스트 이름으로 search
      const q = encodeURIComponent(`artist:${artist.name}`);
      const searchRes = await spotifyFetch(`${SPOTIFY_API}/search?q=${q}&type=track&limit=10`, { headers });
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        topTracks = (searchData.tracks?.items ?? []).map(mapTrack);
      }
    }

    let albums: any[] = [];
    const albumsRes = await spotifyFetch(
      `${SPOTIFY_API}/artists/${id}/albums?include_groups=album,single,compilation&limit=50&market=KR`,
      { headers },
    );
    if (albumsRes.ok) {
      const albumsData = await albumsRes.json();
      albums = (albumsData.items ?? []).map((a: any) => ({
        id: a.id,
        name: a.name,
        images: a.images ?? [],
        release_date: a.release_date ?? "",
        total_tracks: a.total_tracks ?? 0,
        album_type: a.album_type ?? "album",
        album_group: a.album_group ?? a.album_type ?? "album",
      }));

      // 50개 이상이면 다음 페이지도 가져오기
      if (albumsData.next) {
        const nextRes = await spotifyFetch(albumsData.next, { headers });
        if (nextRes.ok) {
          const nextData = await nextRes.json();
          const more = (nextData.items ?? []).map((a: any) => ({
            id: a.id,
            name: a.name,
            images: a.images ?? [],
            release_date: a.release_date ?? "",
            total_tracks: a.total_tracks ?? 0,
            album_type: a.album_type ?? "album",
            album_group: a.album_group ?? a.album_type ?? "album",
          }));
          albums = [...albums, ...more];
        }
      }

      // 최신순 정렬
      albums.sort((a, b) => (b.release_date ?? "").localeCompare(a.release_date ?? ""));
    }

    const result = { artist, topTracks, albums };
    // 데이터가 제대로 있을 때만 캐시
    if (topTracks.length > 0 || albums.length > 0) {
      setCache(cacheKey, result, CACHE_TTL);
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[artists] Error:", err);
    return NextResponse.json({ error: "Failed to fetch artist" }, { status: 500 });
  }
}
