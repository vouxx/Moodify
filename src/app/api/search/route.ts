import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 30 * 1000; // 30초

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.trim().length === 0) {
    return NextResponse.json({ error: "Query required" }, { status: 400 });
  }

  const type = req.nextUrl.searchParams.get("type") || "track,artist,album,playlist";
  const limit = req.nextUrl.searchParams.get("limit") || "10";
  const offset = req.nextUrl.searchParams.get("offset") || "0";

  const cacheKey = `search:${q.trim()}:${type}:${limit}:${offset}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const params = new URLSearchParams({
      q: q.trim(),
      type,
      limit,
      offset,
      market: "KR",
    });

    const res = await spotifyFetch(`${SPOTIFY_API}/search?${params}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!res.ok) {
      console.error("[search] Spotify API error:", res.status);
      return NextResponse.json({ error: "Search failed" }, { status: res.status });
    }

    const data = await res.json();

    const tracks = (data.tracks?.items ?? []).map((t: any) => ({
      id: t.id,
      name: t.name,
      artists: (t.artists ?? []).map((a: any) => ({ id: a.id, name: a.name })),
      album: {
        id: t.album?.id ?? "",
        name: t.album?.name ?? "",
        images: t.album?.images ?? [],
      },
      duration_ms: t.duration_ms ?? 0,
      preview_url: t.preview_url ?? null,
      uri: t.uri,
      external_urls: t.external_urls ?? {},
    }));

    const artists = (data.artists?.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      genres: a.genres ?? [],
      followers: a.followers?.total ?? 0,
    }));

    const albums = (data.albums?.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      artists: (a.artists ?? []).map((ar: any) => ({ id: ar.id, name: ar.name })),
      release_date: a.release_date ?? "",
      total_tracks: a.total_tracks ?? 0,
    }));

    const playlists = (data.playlists?.items ?? []).filter(Boolean).map((p: any) => ({
      id: p.id,
      name: p.name,
      images: p.images ?? [],
      owner: p.owner?.display_name ?? "",
      tracks_total: p.tracks?.total ?? 0,
      description: p.description ?? "",
    }));

    const result = { tracks, artists, albums, playlists };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[search] Error:", err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
