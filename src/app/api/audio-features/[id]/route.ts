import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { isSpotifyId } from "@/lib/validate";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 10 * 60 * 1000; // 10분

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
    return NextResponse.json({ error: "Invalid track id" }, { status: 400 });
  }

  const cacheKey = `af:${id}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const res = await spotifyFetch(`${SPOTIFY_API}/audio-features/${id}`, {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });

    // API가 deprecated되었거나 접근 불가한 경우 graceful fallback
    if (!res.ok) {
      return NextResponse.json({ tempo: null, energy: null });
    }

    const data = await res.json();
    const result = {
      tempo: data.tempo ?? null,
      energy: data.energy ?? null,
      danceability: data.danceability ?? null,
      valence: data.valence ?? null,
    };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ tempo: null, energy: null });
  }
}
