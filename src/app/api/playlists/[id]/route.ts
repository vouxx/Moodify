import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getPlaylistCache, setPlaylistCache } from "@/lib/playlistDirty";
import { isSpotifyId } from "@/lib/validate";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 15 * 60 * 1000; // 15분
const MAX_EXTRA_PAGES = 100; // 추가 페이지 루프 상한 (next가 끝나지 않는 경우 방지)

/**
 * 페이지네이션 URL이 해당 플레이리스트의 Spotify API 경로인지 확인.
 * 이 URL로 유저의 access token이 전송되므로 다른 호스트/경로는 절대 허용하지 않는다.
 */
function toPlaylistPageUrl(raw: unknown, playlistId: string): string | null {
  if (typeof raw !== "string" || raw.length > 2000) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.host !== "api.spotify.com") return null;
    if (url.username || url.password) return null;
    // pathname은 URL 파서가 "../"를 정규화한 뒤의 값
    if (!url.pathname.startsWith(`/v1/playlists/${playlistId}/`)) return null;
    return url.href;
  } catch {
    return null;
  }
}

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
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isSpotifyId(id)) {
    return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
  }
  const after = request.nextUrl.searchParams.get("after");

  // after 파라미터가 있으면 추가 트랙만 반환 (2차 요청)
  if (after) {
    const startUrl = toPlaylistPageUrl(after, id);
    if (!startUrl) {
      return NextResponse.json({ error: "Invalid after" }, { status: 400 });
    }
    return fetchRemainingTracks(startUrl, id, auth.accessToken);
  }

  // 전체 캐시가 있으면 바로 반환
  // 비공개 플레이리스트가 다른 유저에게 캐시로 노출되지 않도록 유저별 키 사용
  const cacheKey = `playlist:${auth.spotifyId}:${id}`;
  const cached = await getPlaylistCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const headers = { Authorization: `Bearer ${auth.accessToken}` };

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
      setPlaylistCache(cacheKey, result, CACHE_TTL);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[playlists/id] Error:", err);
    return NextResponse.json({ error: "Failed to fetch playlist" }, { status: 500 });
  }
}

/** 나머지 트랙 페이지네이션 (2차 요청) */
async function fetchRemainingTracks(startUrl: string, playlistId: string, accessToken: string) {
  const headers = { Authorization: `Bearer ${accessToken}` };
  const allTracks: (SpotifyTrack & { added_at?: string })[] = [];

  let nextUrl: string | null = startUrl;
  let pages = 0;
  while (nextUrl && pages < MAX_EXTRA_PAGES) {
    pages++;
    const res = await fetchWithRetry(nextUrl, headers);
    if (!res.ok) break;
    const page = await res.json();
    const items = page.items ?? [];
    if (items.length === 0) break;

    const tracks = items
      .map(extractTrack)
      .filter((t: any): t is SpotifyTrack & { added_at?: string } => t !== null);
    allTracks.push(...tracks);
    // 응답의 next도 같은 기준으로 검증한 뒤에만 따라간다
    nextUrl = toPlaylistPageUrl(page.next, playlistId);
  }

  return NextResponse.json({ tracks: allTracks });
}
