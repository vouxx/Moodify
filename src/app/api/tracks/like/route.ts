import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { spotifyFetch } from "@/lib/spotify";
import { getCache, setCache, invalidateCache } from "@/lib/cache";

const SPOTIFY_API = "https://api.spotify.com/v1/me/tracks";
const CACHE_TTL = 60 * 1000; // 1분

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing track id" }, { status: 400 });
  }

  const cacheKey = `liked:${id}`;
  const cached = getCache<{ saved: boolean }>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const res = await spotifyFetch(`${SPOTIFY_API}/contains?ids=${id}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Spotify API error" }, { status: res.status });
  }

  const [saved] = await res.json();
  const result = { saved };
  setCache(cacheKey, result, CACHE_TTL);
  return NextResponse.json(result);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Missing track id" }, { status: 400 });
    }

    const res = await spotifyFetch(SPOTIFY_API, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: [id] }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[tracks/like] PUT ${res.status}:`, body);
      return NextResponse.json(
        { error: "Spotify API error", status: res.status, spotifyError: body },
        { status: res.status },
      );
    }

    invalidateCache(`liked:${id}`);
    return NextResponse.json({ saved: true });
  } catch (err) {
    console.error("[tracks/like] PUT error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Missing track id" }, { status: 400 });
    }

    const res = await spotifyFetch(SPOTIFY_API, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: [id] }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[tracks/like] DELETE ${res.status}:`, body);
      return NextResponse.json(
        { error: "Spotify API error", status: res.status, spotifyError: body },
        { status: res.status },
      );
    }

    invalidateCache(`liked:${id}`);
    return NextResponse.json({ saved: false });
  } catch (err) {
    console.error("[tracks/like] DELETE error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
