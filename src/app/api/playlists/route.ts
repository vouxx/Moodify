import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `pl:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const headers = { Authorization: `Bearer ${session.accessToken}` };

    const [res, savedRes] = await Promise.all([
      fetch(`${SPOTIFY_API}/me/playlists?limit=50`, { headers }),
      fetch(`${SPOTIFY_API}/me/tracks?limit=1`, { headers }),
    ]);

    if (!res.ok) {
      // 429일 때 Retry-After 헤더 존중, 에러 캐시로 재요청 폭주 방지
      const retryAfter = parseInt(res.headers.get("Retry-After") || "300", 10);
      const cacheTTL = Math.min(retryAfter * 1000, 5 * 60 * 1000); // 최대 5분
      const empty = { playlists: [], retry: true, _s: res.status, _ra: res.headers.get("Retry-After") };
      setCache(cacheKey, empty, cacheTTL);
      return NextResponse.json(empty);
    }

    const data = await res.json();
    const savedTotal = savedRes.ok ? (await savedRes.json()).total ?? 0 : 0;

    let playlists = mapPlaylists(data);

    // tracks.total이 안 오는 경우 → 개별 조회로 보충 (최대 5개, 429 시 중단)
    const missingCounts = playlists.filter((p: any) => p.tracksTotal === 0);
    if (missingCounts.length > 0 && missingCounts.length <= 5) {
      const countMap = new Map<string, number>();
      for (const p of missingCounts) {
        try {
          const r = await fetch(`${SPOTIFY_API}/playlists/${p.id}?fields=tracks.total`, { headers });
          if (r.ok) {
            const d = await r.json();
            const total = d?.tracks?.total;
            if (total !== undefined) countMap.set(p.id, total);
          } else if (r.status === 429) {
            break;
          }
        } catch {}
      }
      if (countMap.size > 0) {
        playlists = playlists.map((p: any) => ({
          ...p,
          tracksTotal: countMap.get(p.id) ?? p.tracksTotal,
        }));
      }
    }

    const result = { playlists, savedTotal };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ playlists: [], retry: true });
  }
}

function mapPlaylists(data: any) {
  const items = data.items ?? [];
  return items.map((item: any) => {
    const tracks = item.tracks;
    const tracksTotal = typeof tracks === "object" && tracks !== null
      ? (tracks.total ?? 0)
      : 0;
    return {
      id: item.id,
      name: item.name,
      image: item.images?.[0]?.url ?? null,
      owner: item.owner?.display_name ?? "",
      tracksTotal,
    };
  });
}
