import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 10 * 60 * 1000; // 10분

function fetchOnce(url: string, options: RequestInit): Promise<Response> {
  return Promise.race([
    fetch(url, options),
    new Promise<Response>((resolve) =>
      setTimeout(() => resolve(new Response("{}", { status: 408 })), 8000),
    ),
  ]);
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `playlists:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const headers = { Authorization: `Bearer ${session.accessToken}` };
    const fetchOpts = { headers, cache: "no-store" as const };

    const res = await fetchOnce(`${SPOTIFY_API}/me/playlists?limit=50`, fetchOpts);

    if (!res.ok) {
      // 429 시 Retry-After 기반 캐시 (불필요한 재호출 방지)
      const retryAfter = parseInt(res.headers.get("Retry-After") || "60", 10);
      const cacheTTL = Math.min(retryAfter * 1000, 10 * 60 * 1000); // 최대 10분
      const empty = { playlists: [], retry: true };
      setCache(cacheKey, empty, cacheTTL);
      return NextResponse.json(empty);
    }

    const data = await res.json();

    const userId = session.user?.id ?? "";
    const playlists = mapPlaylists(data, userId);

    // tracksTotal이 0인 항목이 있으면 개별 조회로 보정 (실패해도 무시)
    const countMap = new Map<string, number>();
    let rateLimited = false;
    const needsEnrichment = playlists.some((p: any) => p.tracksTotal === 0);

    if (needsEnrichment) {
      for (let i = 0; i < playlists.length && !rateLimited; i += 3) {
        if (i > 0) await new Promise((r) => setTimeout(r, 200));
        const batch = playlists.slice(i, i + 3);
        const results = await Promise.allSettled(
          batch.map((p: any) =>
            fetch(
              `${SPOTIFY_API}/playlists/${p.id}?fields=items.total`,
              fetchOpts,
            ).then(async (r) => {
              if (r.status === 429) { rateLimited = true; return null; }
              if (!r.ok) return null;
              const d = await r.json();
              return { id: p.id, total: d?.items?.total };
            }),
          ),
        );

        for (const r of results) {
          if (r.status === "fulfilled" && r.value && typeof r.value.total === "number") {
            countMap.set(r.value.id, r.value.total);
          }
        }
      }
    }

    const enriched = playlists.map((p: any) => ({
      ...p,
      tracksTotal: Math.max(countMap.get(p.id) ?? 0, p.tracksTotal),
    }));

    const savedTotal = enriched.reduce((sum: number, p: any) => sum + p.tracksTotal, 0);
    const result = { playlists: enriched, savedTotal };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ playlists: [], retry: true });
  }
}

function mapPlaylists(data: any, userId: string) {
  const items = data.items ?? [];
  const filtered = userId
    ? items.filter((item: any) => item.owner?.id === userId)
    : items;
  return filtered.map((item: any) => {
    // Spotify API: tracks → items 필드명 변경 대응
    const ref = item.tracks ?? item.items;
    let tracksTotal = 0;
    if (typeof ref === "number") {
      tracksTotal = ref;
    } else if (typeof ref === "object" && ref !== null) {
      tracksTotal = ref.total ?? 0;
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
