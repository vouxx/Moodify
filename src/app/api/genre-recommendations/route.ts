import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { extractTrack, spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";

const CACHE_TTL = 10 * 60 * 1000; // 10분

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = req.nextUrl.searchParams.get("query");
  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const cacheKey = `genre-rec:${session.user?.email}:${query}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const params = new URLSearchParams({
      q: query,
      type: "track",
      limit: "10",
      market: "KR",
    });

    const res = await spotifyFetch(`https://api.spotify.com/v1/search?${params}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!res.ok) {
      console.error("[genre-recommendations] Search failed:", res.status, await res.text());
      return NextResponse.json({ tracks: [] });
    }

    const data = await res.json();
    const items = data.tracks?.items ?? [];
    const tracks = items.map(extractTrack).filter(Boolean);

    // 셔플
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
    }

    const result = { tracks };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[genre-recommendations] Error:", err);
    return NextResponse.json({ tracks: [] });
  }
}
