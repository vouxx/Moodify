import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";
import type { SpotifyTrack } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분 (사이드바와 동일)

function extractTrack(item: any): (SpotifyTrack & { added_at?: string }) | null {
  // Spotify 응답 형태: { track: {...} } 또는 개발 모드 { item: {...} }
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

function findItemsArray(data: any): any[] {
  // 1) 표준: data.tracks.items
  if (Array.isArray(data.tracks?.items)) return data.tracks.items;
  // 2) 개발 모드 변형: data.items가 페이지네이션 객체 { items: [...], next, total, ... }
  if (data.items && !Array.isArray(data.items) && Array.isArray(data.items.items)) return data.items.items;
  // 3) data.items가 직접 배열
  if (Array.isArray(data.items)) return data.items;
  return [];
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
    // 직렬 큐(spotifyFetch) 사용하지 않음 — 큐 점령 방지
    let playlistRes = await fetch(`${SPOTIFY_API}/playlists/${id}`, { headers });

    // 429 시 Retry-After 존중하여 1회 재시도
    if (playlistRes.status === 429) {
      const retryAfter = Math.min(Number(playlistRes.headers.get("Retry-After")) || 1, 5);
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      playlistRes = await fetch(`${SPOTIFY_API}/playlists/${id}`, { headers });
    }

    if (!playlistRes.ok) {
      return NextResponse.json({ error: "Failed to fetch playlist" }, { status: playlistRes.status });
    }

    const data = await playlistRes.json();

    const rawItems = findItemsArray(data);

    const tracks = rawItems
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
      tracksTotal: data.tracks?.total ?? data.items?.total ?? tracks.length,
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
