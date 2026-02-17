import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getRecommendations } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. 최근 재생 트랙 가져오기
    const recentRes = await fetch(`${SPOTIFY_API}/me/player/recently-played?limit=20`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!recentRes.ok) {
      return NextResponse.json({ error: "Failed to fetch recent" }, { status: recentRes.status });
    }

    const recentData = await recentRes.json();
    const items = recentData.items ?? [];

    // 2. 아티스트 ID 추출 (중복 제거)
    const artistIds = Array.from(
      new Set(
        items.flatMap((item: any) =>
          (item.track?.artists ?? []).map((a: any) => a.id)
        )
      )
    ).slice(0, 20) as string[];

    if (artistIds.length === 0) {
      return NextResponse.json({ tracks: [] });
    }

    // 3. 아티스트 상세 정보 (장르 포함)
    const artistRes = await fetch(`${SPOTIFY_API}/artists?ids=${artistIds.join(",")}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!artistRes.ok) {
      return NextResponse.json({ tracks: [] });
    }

    const artistData = await artistRes.json();
    const genreCount: Record<string, number> = {};
    for (const artist of artistData.artists ?? []) {
      for (const genre of artist.genres ?? []) {
        genreCount[genre] = (genreCount[genre] || 0) + 1;
      }
    }

    // 4. 상위 3개 장르 추출
    const topGenres = Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([genre]) => genre);

    if (topGenres.length === 0) {
      return NextResponse.json({ tracks: [] });
    }

    // 5. 장르 기반 추천
    const tracks = await getRecommendations(session.accessToken, {
      seed_genres: topGenres,
      limit: 15,
    });

    // 최근 재생한 곡 ID 제외
    const recentIds = new Set(items.map((item: any) => item.track?.id));
    const filtered = tracks.filter((t) => !recentIds.has(t.id));

    return NextResponse.json({
      tracks: filtered.slice(0, 10),
      genres: topGenres,
    });
  } catch (err) {
    console.error("[recently-played-recommendations] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
