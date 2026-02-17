import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timeRange = req.nextUrl.searchParams.get("time_range") || "medium_term";
  const limit = req.nextUrl.searchParams.get("limit") || "50";

  try {
    const res = await fetch(
      `${SPOTIFY_API}/me/top/artists?time_range=${timeRange}&limit=${limit}`,
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed" }, { status: res.status });
    }

    const data = await res.json();
    const artists = (data.items ?? []).map((a: any) => ({
      id: a.id,
      name: a.name,
      images: a.images ?? [],
      genres: a.genres ?? [],
      followers: a.followers?.total ?? 0,
      popularity: a.popularity ?? 0,
    }));

    // 장르 분포 계산
    const genreCount: Record<string, number> = {};
    for (const artist of artists) {
      for (const genre of artist.genres) {
        genreCount[genre] = (genreCount[genre] || 0) + 1;
      }
    }
    const genreDistribution = Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([genre, count]) => ({ genre, count }));

    return NextResponse.json({ artists, genreDistribution });
  } catch (err) {
    console.error("[stats/top-artists] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
