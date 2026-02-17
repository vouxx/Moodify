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
    const artists = (data.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      genres: a.genres ?? [],
      followers: a.followers?.total ?? 0,
      popularity: a.popularity ?? 0,
    }));

    const genreDistribution = calcGenreDistribution(artists);

    const result = { artists, genreDistribution };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[stats/top-artists] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
