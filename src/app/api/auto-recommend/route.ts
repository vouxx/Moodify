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

  const mood = req.nextUrl.searchParams.get("mood") as Mood | null;
  const feeling = req.nextUrl.searchParams.get("feeling") as Feeling | null;
  const weather = req.nextUrl.searchParams.get("weather") as WeatherCondition | null;

  const cacheKey = `auto-rec:${mood}:${feeling}:${weather}`;
  const cached = getCache<any>(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const params = buildRecommendationParams({
      mood: mood ?? undefined,
      weather: weather ?? undefined,
      feeling: feeling ?? undefined,
    });

    const result = await getRecommendations(session.accessToken, params);
    const response = { tracks: result.tracks };
    if (result.tracks.length > 0) setCache(cacheKey, response, CACHE_TTL);

    return NextResponse.json(response);
  } catch (err) {
    console.error("[auto-recommend] Error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
