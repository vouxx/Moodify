import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { extractTrack, spotifyFetch } from "@/lib/spotify";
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
  const cacheKey = `top-tracks:${auth.spotifyId}:${timeRange}:${limit}`;
  const cached = getCache<{ tracks: any[] }>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const res = await spotifyFetch(
      `${SPOTIFY_API}/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${auth.accessToken}` } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    const data = await res.json();
    let tracks = (data.items ?? [])
      .map((item: any) => extractTrack(item))
      .filter(Boolean);

    // 부족하면 플레이리스트에서 보충
    if (tracks.length < 10) {
      const fallback = await getPlaylistFallback(auth.accessToken, auth.spotifyId);
      if (fallback) {
        const existingIds = new Set(tracks.map((t: any) => t.id));
        for (const t of fallback.tracks) {
          if (!existingIds.has(t.id)) { tracks.push(t); existingIds.add(t.id); }
          if (tracks.length >= parseInt(limit)) break;
        }
      }
    }

    const result = { tracks };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[stats/top-tracks] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
