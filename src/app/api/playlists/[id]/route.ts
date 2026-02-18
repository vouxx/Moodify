import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  const track = item?.track ?? item?.item ?? item;
  if (!track?.id || !track?.uri || !track?.name || track.is_local) return null;

  return {
    id: track.id,
    name: track.name,
    artists: (track.artists ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
    })),
    album: {
      id: track.album?.id ?? "",
      name: track.album?.name ?? "",
      images: track.album?.images ?? [],
    },
    duration_ms: track.duration_ms ?? 0,
    preview_url: track.preview_url ?? null,
    uri: track.uri,
    external_urls: track.external_urls ?? {},
    added_at: item?.added_at,
  };
}

async function fetchWithRetry(url: string, headers: Record<string, string>): Promise<Response> {
  let res = await fetch(url, { headers });
  if (res.status === 429) {
    const retryAfter = Math.min(Number(res.headers.get("Retry-After")) || 1, 5);
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    res = await fetch(url, { headers });
  }
  return res;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const cacheKey = `playlist:${id}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    // 플레이리스트 메타데이터 + 첫 100개 트랙 (원래 방식)
    const playlistRes = await fetchWithRetry(`${SPOTIFY_API}/playlists/${id}`, headers);

    if (!playlistRes.ok) {
      return NextResponse.json({ error: "Failed to fetch playlist" }, { status: playlistRes.status });
    }

    const data = await playlistRes.json();

    // 첫 페이지 트랙 수집 (Spotify 응답 형식이 다양하므로 여러 경로 확인)
    const tracksObj = data.tracks ?? data.items ?? {};
    const firstItems: any[] = Array.isArray(tracksObj.items) ? tracksObj.items
      : Array.isArray(tracksObj) ? tracksObj : [];
    const total: number = tracksObj.total ?? firstItems.length;

    // next URL을 따라가며 나머지 트랙 가져오기
    const allItems = [...firstItems];
    let nextUrl: string | null = tracksObj.next ?? null;
    while (nextUrl) {
      const tracksRes = await fetchWithRetry(nextUrl, headers);
      if (!tracksRes.ok) break;
      const page = await tracksRes.json();
      const items = page.items ?? [];
      if (items.length === 0) break;
      allItems.push(...items);
      nextUrl = page.next ?? null;
    }

    const tracks = allItems
      .map(extractTrack)
      .filter((t): t is SpotifyTrack & { added_at?: string } => t !== null);

    const totalDurationMs = tracks.reduce((sum, t) => sum + t.duration_ms, 0);

    const playlist = {
      id: data.id,
      name: data.name,
      description: data.description,
      images: data.images ?? [],
      owner: {
        id: data.owner?.id,
        display_name: data.owner?.display_name,
      },
      tracksTotal: total,
      totalDurationMs,
      followers: data.followers?.total ?? 0,
    };

    const result = { playlist, tracks };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[playlists/id] Error:", err);
    return NextResponse.json({ error: "Failed to fetch playlist" }, { status: 500 });
  }
}
