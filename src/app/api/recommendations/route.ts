import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getRecommendations } from "@/lib/spotify";
import { buildRecommendationParams } from "@/lib/recommend";
import { getCache, setCache } from "@/lib/cache";
import type { Mood, Feeling } from "@/lib/recommend";
import type { WeatherCondition } from "@/lib/weather";

const CACHE_TTL = 3 * 60 * 1000; // 3분

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const mood = searchParams.get("mood") as Mood | null;
  const weather = searchParams.get("weather") as WeatherCondition | null;
  const feeling = searchParams.get("feeling") as Feeling | null;
  const genres = searchParams.get("genres");

  const cacheKey = `rec:${mood}:${feeling}:${weather}:${genres ?? ""}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const params = buildRecommendationParams({
    mood: mood ?? undefined,
    weather: weather ?? undefined,
    feeling: feeling ?? undefined,
  });

  // Gemini가 분석한 장르를 기존 장르 앞에 합침 (소문자+하이픈 정규화, 중복 제거)
  if (genres) {
    const aiGenres = genres
      .split(",")
      .map((g) => g.trim().toLowerCase().replace(/\s+/g, "-"));
    const merged = Array.from(new Set([...aiGenres, ...params.seed_genres]));
    params.seed_genres = merged.slice(0, 5);
  }

  try {
    const result = await getRecommendations(session.accessToken, params);

    // rate limit으로 트랙을 못 가져온 경우 구분
    const rateLimited = result.debugLog.some((l) => l.includes("status=429"));
    if (result.tracks.length === 0 && rateLimited) {
      return NextResponse.json(
        { error: "rate_limited", tracks: [], _debug: result.debugLog },
        { status: 429 }
      );
    }

    const response = {
      tracks: result.tracks,
      params,
      _debug: result.debugLog,
    };
    if (result.tracks.length > 0) setCache(cacheKey, response, CACHE_TTL);
    return NextResponse.json(response);
  } catch (err) {
    console.error("[recommendations] Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
