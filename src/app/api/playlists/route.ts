import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `playlists:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const res = await fetch("https://api.spotify.com/v1/me/playlists?limit=50", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("Retry-After") || "3");
      if (retryAfter <= 5) {
        await new Promise((r) => setTimeout(r, retryAfter * 1000));
        const retry = await fetch("https://api.spotify.com/v1/me/playlists?limit=50", {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
        if (retry.ok) {
          const data = await retry.json();
          const result = { playlists: mapPlaylists(data) };
          setCache(cacheKey, result, CACHE_TTL);
          return NextResponse.json(result);
        }
      }
      return NextResponse.json({ error: "Rate limited", playlists: [] }, { status: 429 });
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch playlists", playlists: [] },
        { status: res.status },
      );
    }

    const data = await res.json();
    const result = { playlists: mapPlaylists(data) };
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[playlists] Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    );
  }
}

function mapPlaylists(data: any) {
  return (data.items ?? []).map((item: any) => ({
    id: item.id,
    name: item.name,
    image: item.images?.[0]?.url ?? null,
    owner: item.owner?.display_name ?? "",
    tracksTotal: item.tracks?.total ?? 0,
  }));
}
