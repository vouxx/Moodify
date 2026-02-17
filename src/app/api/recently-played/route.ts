import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 2 * 60 * 1000; // 2분 (최근 재생은 자주 바뀜)

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `recently-played:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const res = await fetch(`${SPOTIFY_API}/me/player/recently-played?limit=20`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("Retry-After") || "3");
      if (retryAfter <= 5) {
        await new Promise((r) => setTimeout(r, retryAfter * 1000));
        return GET();
      }
    }

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch" }, { status: res.status });
    }

    const data = await res.json();
    const tracks = (data.items ?? [])
      .map((item: any) => {
        const track = extractTrack(item);
        return track ? { ...track, played_at: item.played_at } : null;
      })
      .filter(Boolean);

    // 중복 제거 (같은 곡 여러 번 재생)
    const seen = new Set<string>();
    const unique = tracks.filter((t: any) => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });

    const result = { tracks: unique };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[recently-played] Error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
