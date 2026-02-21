import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getRecommendations, spotifyFetch, enrichArtistGenres } from "@/lib/spotify";
import { getCache, setCache } from "@/lib/cache";
import { calcGenreDistribution } from "@/lib/utils";

const SPOTIFY_API = "https://api.spotify.com/v1";
const CACHE_TTL = 5 * 60 * 1000; // 5분

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `recent-recs:${session.user?.email}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    // 1. 최근 재생 트랙 가져오기
    const recentRes = await spotifyFetch(`${SPOTIFY_API}/me/player/recently-played?limit=20`, {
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

    // 3. 아티스트 상세 정보 (장르 포함) — enrichArtistGenres로 MusicBrainz fallback 지원
    const artistObjs = artistIds.map((id) => {
      const item = items.find((it: any) =>
        (it.track?.artists ?? []).some((a: any) => a.id === id)
      );
      const matched = item?.track?.artists?.find((a: any) => a.id === id);
      return { id, name: matched?.name ?? "", genres: [] as string[] };
    });

    await enrichArtistGenres(
      artistObjs,
      { Authorization: `Bearer ${session.accessToken}` },
      10,
    );

    const topGenres = calcGenreDistribution(artistObjs, 3)
      .map((g) => g.genre);

    if (topGenres.length === 0) {
      return NextResponse.json({ tracks: [] });
    }

    // 5. 장르 기반 추천
    const recResult = await getRecommendations(session.accessToken, {
      seed_genres: topGenres,
      limit: 15,
    });

    // 최근 재생한 곡 ID 제외
    const recentIds = new Set(items.map((item: any) => item.track?.id));
    const filtered = recResult.tracks.filter((t) => !recentIds.has(t.id));

    const result = { tracks: filtered.slice(0, 10), genres: topGenres };
    setCache(cacheKey, result, CACHE_TTL);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[recently-played-recommendations] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
