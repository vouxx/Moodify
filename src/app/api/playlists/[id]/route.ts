import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 15 * 60 * 1000; // 15분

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
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const after = request.nextUrl.searchParams.get("after");

  // after 파라미터가 있으면 추가 트랙만 반환 (2차 요청)
  if (after) {
    return fetchRemainingTracks(after, session.accessToken);
  }

  // 전체 캐시가 있으면 바로 반환
  const cacheKey = `playlist:${id}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const headers = { Authorization: `Bearer ${session.accessToken}` };

  try {
    const playlistRes = await fetchWithRetry(`${SPOTIFY_API}/playlists/${id}`, headers);

    if (!playlistRes.ok) {
      return NextResponse.json({ error: "Failed to fetch playlist" }, { status: playlistRes.status });
    }

    const data = await playlistRes.json();

    const tracksObj = data.tracks ?? data.items ?? {};
    const firstItems: any[] = Array.isArray(tracksObj.items) ? tracksObj.items
      : Array.isArray(tracksObj) ? tracksObj : [];
    const total: number = tracksObj.total ?? firstItems.length;
    const nextUrl: string | null = tracksObj.next ?? null;

    const tracks = firstItems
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

    const result = {
      playlist,
      tracks,
      hasMore: !!nextUrl,
      nextUrl: nextUrl ?? undefined,
    };

    // 전체 데이터면 캐시, 부분이면 캐시 안 함
    if (!nextUrl) {
      setCache(cacheKey, result, CACHE_TTL);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[playlists/id] Error:", err);
    return NextResponse.json({ error: "Failed to fetch playlist" }, { status: 500 });
  }
}

/** 나머지 트랙 페이지네이션 (2차 요청) */
async function fetchRemainingTracks(startUrl: string, accessToken: string) {
  const headers = { Authorization: `Bearer ${accessToken}` };
  const allTracks: (SpotifyTrack & { added_at?: string })[] = [];

  let nextUrl: string | null = startUrl;
  while (nextUrl) {
    const res = await fetchWithRetry(nextUrl, headers);
    if (!res.ok) break;
    const page = await res.json();
    const items = page.items ?? [];
    if (items.length === 0) break;

    const tracks = items
      .map(extractTrack)
      .filter((t: any): t is SpotifyTrack & { added_at?: string } => t !== null);
    allTracks.push(...tracks);
    nextUrl = page.next ?? null;
  }

  return NextResponse.json({ tracks: allTracks });
}
