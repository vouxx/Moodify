import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch, enrichArtistGenres } from "@/lib/spotify";
import { calcGenreDistribution } from "@/lib/utils";
import { getCache, setCache } from "@/lib/cache";
import { getPlaylistFallback } from "@/lib/playlistFallback";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 30 * 60 * 1000; // 30분
const VALID_TIME_RANGES = ["short_term", "medium_term", "long_term"];

export async function GET(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timeRange = req.nextUrl.searchParams.get("time_range") || "medium_term";
  const limitParam = req.nextUrl.searchParams.get("limit") || "50";
  const limitNum = Number(limitParam);

  // Spotify URL 쿼리에 그대로 들어가는 값이므로 허용 값만 통과
  if (
    !VALID_TIME_RANGES.includes(timeRange) ||
    !Number.isInteger(limitNum) || limitNum < 1 || limitNum > 50
  ) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }
  const limit = String(limitNum);

  // limit이 다르면 결과도 다르므로 캐시 키에 포함
  const cacheKey = `top-artists:${auth.spotifyId}:${timeRange}:${limit}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const res = await spotifyFetch(
      `${SPOTIFY_API}/me/top/artists?time_range=${timeRange}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${auth.accessToken}` } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    const data = await res.json();
    let artists = (data.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      genres: a.genres ?? [],
      followers: a.followers?.total ?? 0,
      popularity: a.popularity ?? 0,
    }));

    // Dev mode에서 장르가 비어있으면 enrichArtistGenres로 보충 (MusicBrainz fallback 포함)
    const hasGenres = artists.some((a: any) => a.genres.length > 0);
    if (!hasGenres && artists.length > 0) {
      await enrichArtistGenres(
        artists,
        { Authorization: `Bearer ${auth.accessToken}` },
        10,
      );
    }

    // 부족하면 플레이리스트에서 보충
    const artistsWithGenres = artists.filter((a: any) => a.genres.length > 0);
    if (artistsWithGenres.length < 5) {
      const fallback = await getPlaylistFallback(auth.accessToken, auth.spotifyId);
      if (fallback) {
        // 기존 아티스트의 빈 장르 업데이트
        const fallbackMap = new Map(fallback.artists.map((a) => [a.id, a.genres]));
        for (const artist of artists) {
          if (artist.genres.length === 0 && fallbackMap.has(artist.id)) {
            artist.genres = fallbackMap.get(artist.id)!;
          }
        }
        // 새 아티스트 추가
        const existingIds = new Set(artists.map((a: any) => a.id));
        for (const a of fallback.artists) {
          if (!existingIds.has(a.id) && a.genres.length > 0) {
            artists.push({ id: a.id, name: a.name, images: [], genres: a.genres, followers: 0, popularity: 0 });
            existingIds.add(a.id);
          }
        }
      }
    }

    const genreDistribution = calcGenreDistribution(artists);

    const result = { artists, genreDistribution };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[stats/top-artists] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
