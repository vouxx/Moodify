import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { setCache } from "@/lib/cache";
import { getDirtyPlaylistIds, getPlaylistCache, setPlaylistCache } from "@/lib/playlistDirty";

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
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `playlists:${auth.spotifyId}`;
  const cached = await getPlaylistCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const headers = { Authorization: `Bearer ${auth.accessToken}` };
    const fetchOpts = { headers, cache: "no-store" as const };

    const res = await fetchOnce(`${SPOTIFY_API}/me/playlists?limit=50`, fetchOpts);

    if (!res.ok) {
      // 토큰 만료/권한 문제는 빈 목록으로 숨기지 않고 그대로 알린다 (캐시도 하지 않음)
      if (res.status === 401) {
        return NextResponse.json({ error: "Unauthorized", playlists: [] }, { status: 401 });
      }
      const empty = { playlists: [], retry: true };
      // 429일 때만 Retry-After 기반 캐시 (불필요한 재호출 방지)
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get("Retry-After"));
        // 헤더가 없거나 숫자가 아니면 60초 (NaN TTL이면 캐시가 영원히 만료되지 않음)
        const retrySec = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
        setCache(cacheKey, empty, Math.min(retrySec * 1000, 10 * 60 * 1000)); // 최대 10분
      }
      return NextResponse.json(empty);
    }

    const data = await res.json();

    const userId = auth.spotifyId;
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

    // 방금 곡을 넣거나 뺀 플레이리스트: 목록 API의 곡 수는 한동안 옛 값이라 개별 조회 값으로 덮어쓴다
    const exactCount = new Map<string, number>();
    if (!rateLimited) {
      const dirtyIds = (await getDirtyPlaylistIds()).filter(
        (id) => !countMap.has(id) && playlists.some((p: any) => p.id === id),
      );
      const results = await Promise.allSettled(
        dirtyIds.map((id) =>
          fetchOnce(`${SPOTIFY_API}/playlists/${id}?fields=items.total`, fetchOpts).then(async (r) => {
            if (!r.ok) return null;
            const d = await r.json();
            return { id, total: d?.items?.total };
          }),
        ),
      );
      for (const r of results) {
        if (r.status === "fulfilled" && r.value && typeof r.value.total === "number") {
          exactCount.set(r.value.id, r.value.total);
        }
      }
    }

    const enriched = playlists.map((p: any) => ({
      ...p,
      tracksTotal: exactCount.get(p.id) ?? Math.max(countMap.get(p.id) ?? 0, p.tracksTotal),
    }));

    const savedTotal = enriched.reduce((sum: number, p: any) => sum + p.tracksTotal, 0);
    const result = { playlists: enriched, savedTotal };
    setPlaylistCache(cacheKey, result, CACHE_TTL);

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
