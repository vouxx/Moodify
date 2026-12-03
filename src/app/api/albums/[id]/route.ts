import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { extractTrack } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isSpotifyId(id)) {
    return NextResponse.json({ error: "Invalid album id" }, { status: 400 });
  }

  const cacheKey = `album:${id}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    // 직렬 큐(spotifyFetch) 사용하지 않음 — 단일 호출 + 캐시로 충분
    const res = await fetch(`${SPOTIFY_API}/albums/${id}`, {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch album" }, { status: res.status });
    }

    const data = await res.json();

    // 앨범 트랙에는 album 정보가 빠져있으므로 직접 주입
    const albumInfo = {
      id: data.id,
      name: data.name,
      images: data.images ?? [],
    };

    const tracks = (data.tracks?.items ?? []).map((item: any) => {
      const t = { ...item, album: albumInfo };
      return extractTrack(t);
    }).filter(Boolean);

    const totalDurationMs = tracks.reduce((sum: number, t: any) => sum + t.duration_ms, 0);

    const album = {
      id: data.id,
      name: data.name,
      images: data.images ?? [],
      artists: (data.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
      release_date: data.release_date ?? "",
      total_tracks: data.total_tracks ?? tracks.length,
      totalDurationMs,
      label: data.label ?? "",
      copyrights: data.copyrights ?? [],
    };

    const result = { album, tracks };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[albums] Error:", err);
    return NextResponse.json({ error: "Failed to fetch album" }, { status: 500 });
  }
}
