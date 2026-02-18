import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";
import { calcGenreDistribution } from "@/lib/utils";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timeRange = req.nextUrl.searchParams.get("time_range") || "medium_term";
  const limit = req.nextUrl.searchParams.get("limit") || "50";

  const cacheKey = `top-artists:${session.user?.email}:${timeRange}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const res = await spotifyFetch(
      `${SPOTIFY_API}/me/top/artists?time_range=${timeRange}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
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

    // Dev mode에서 장르가 비어있으면 검색 API로 장르 추출
    const hasGenres = artists.some((a: any) => a.genres.length > 0);
    if (!hasGenres && artists.length > 0) {
      // 1차: /artists?ids= 로 시도
      const ids = artists.map((a: any) => a.id);
      const batchRes = await spotifyFetch(
        `${SPOTIFY_API}/artists?ids=${ids.slice(0, 50).join(",")}`,
        { headers: { Authorization: `Bearer ${session.accessToken}` } }
      );
      const genreMap = new Map<string, string[]>();
      if (batchRes.ok) {
        const batchData = await batchRes.json();
        for (const a of batchData.artists ?? []) {
          if (a?.genres?.length > 0) genreMap.set(a.id, a.genres);
        }
      }

      // 2차: batch에서도 장르가 없으면 아티스트명으로 검색
      if (genreMap.size === 0) {
        for (const artist of artists.slice(0, 10)) {
          const q = artist.name.replace(/[^a-zA-Z0-9\u3000-\u9FFF\uAC00-\uD7AF\s]/g, "").trim();
          if (!q) continue;
          const searchRes = await spotifyFetch(
            `${SPOTIFY_API}/search?${new URLSearchParams({ q, type: "artist", limit: "1", market: "KR" })}`,
            { headers: { Authorization: `Bearer ${session.accessToken}` } }
          );
          if (!searchRes.ok) continue;
          const searchData = await searchRes.json();
          const found = searchData.artists?.items?.[0];
          if (found?.genres?.length > 0) {
            genreMap.set(artist.id, found.genres);
          }
        }
      }

      if (genreMap.size > 0) {
        artists = artists.map((a: any) => ({
          ...a,
          genres: genreMap.get(a.id) ?? a.genres,
        }));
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
