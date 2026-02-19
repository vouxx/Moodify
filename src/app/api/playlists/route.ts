import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 10 * 60 * 1000; // 10분

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `playlists:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const headers = { Authorization: `Bearer ${session.accessToken}` };
    const fetchOpts = { headers, cache: "no-store" as const };

    const [res, savedRes] = await Promise.all([
      fetch(`${SPOTIFY_API}/me/playlists?limit=50`, fetchOpts),
      fetch(`${SPOTIFY_API}/me/tracks?limit=1`, fetchOpts),
    ]);

    if (!res.ok) {
      const retryAfter = parseInt(res.headers.get("Retry-After") || "300", 10);
      const cacheTTL = Math.max(retryAfter * 1000, 5 * 60 * 1000);
      const empty = { playlists: [], retry: true };
      setCache(cacheKey, empty, cacheTTL);
      return NextResponse.json(empty);
    }

    const data = await res.json();
    const savedTotal = savedRes.ok ? (await savedRes.json()).total ?? 0 : 0;

    const userId = session.user?.id ?? "";
    const playlists = mapPlaylists(data, userId);

    // 곡 수 순차 조회 (rate limit 방지: 3개씩 배치 + 간격)
    const BATCH = 3;
    const countMap = new Map<string, number>();
    let rateLimited = false;

    for (let i = 0; i < playlists.length && !rateLimited; i += BATCH) {
      if (i > 0) await new Promise((r) => setTimeout(r, 200));
      const batch = playlists.slice(i, i + BATCH);
      const results = await Promise.allSettled(
        batch.map((p: any) =>
          fetch(
            `${SPOTIFY_API}/playlists/${p.id}?fields=tracks(total)`,
            fetchOpts,
          ).then(async (r) => {
            if (r.status === 429) { rateLimited = true; return null; }
            if (!r.ok) return null;
            const d = await r.json();
            return { id: p.id, total: d?.tracks?.total };
          }),
        ),
      );

      for (const r of results) {
        if (r.status === "fulfilled" && r.value && r.value.total != null) {
          countMap.set(r.value.id, r.value.total);
        }
      }
    }

    const enriched = playlists.map((p: any) => ({
      ...p,
      tracksTotal: countMap.get(p.id) ?? p.tracksTotal,
    }));

    const result = { playlists: enriched, savedTotal };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ playlists: [], retry: true });
  }
}

function mapPlaylists(data: any, userId: string) {
  const items = data.items ?? [];
  return items
    .filter((item: any) => item.owner?.id === userId)
    .map((item: any) => {
      const tracks = item.tracks;
      let tracksTotal = 0;
      if (typeof tracks === "number") {
        tracksTotal = tracks;
      } else if (typeof tracks === "object" && tracks !== null) {
        tracksTotal = tracks.total ?? 0;
      }
      return {
        id: item.id,
        name: item.name,
        image: item.images?.[0]?.url ?? null,
        owner: item.owner?.display_name ?? "",
        tracksTotal,
      };
    });
}
