import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getRecommendations } from "@/lib/spotify";
import { buildRecommendationParams, RECOMMENDATION_OPTION_VALUES } from "@/lib/recommend";
import { getCache, setCache } from "@/lib/cache";
import type { Mood, Feeling, Situation, Genre, Region, Decade, Tempo } from "@/lib/recommend";
import type { WeatherCondition } from "@/lib/weather";

const CACHE_TTL = 3 * 60 * 1000; // 3분
const MAX_GENRES_PARAM_LENGTH = 200;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export async function GET(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const mood = searchParams.get("mood") as Mood | null;
  const weather = searchParams.get("weather") as WeatherCondition | null;
  const feeling = searchParams.get("feeling") as Feeling | null;
  const situation = searchParams.get("situation") as Situation | null;
  const genre = searchParams.get("genre") as Genre | null;
  const region = searchParams.get("region") as Region | null;
  const decade = searchParams.get("decade") as Decade | null;
  const tempo = searchParams.get("tempo") as Tempo | null;
  const genres = searchParams.get("genres");
  const refresh = searchParams.get("refresh"); // "다른 추천 받기" 시 캐시 무시

  // 허용 목록에 없는 값은 MAP 조회에서 undefined가 되어 예외를 일으키므로 400으로 거절
  const options = { mood, weather, feeling, situation, genre, region, decade, tempo };
  for (const key of Object.keys(options) as (keyof typeof options)[]) {
    const value = options[key];
    if (value !== null && !(RECOMMENDATION_OPTION_VALUES[key] as string[]).includes(value)) {
      return NextResponse.json({ error: `Invalid ${key}` }, { status: 400 });
    }
  }
  if (genres && genres.length > MAX_GENRES_PARAM_LENGTH) {
    return NextResponse.json({ error: "Invalid genres" }, { status: 400 });
  }

  const cacheKey = `rec:${mood}:${feeling}:${weather}:${situation}:${genre}:${region}:${decade}:${tempo}:${genres ?? ""}`;
  if (!refresh) {
    const cached = getCache<any>(cacheKey);
    if (cached) return NextResponse.json(cached);
  }

  const params = buildRecommendationParams({
    mood: mood ?? undefined,
    weather: weather ?? undefined,
    feeling: feeling ?? undefined,
    situation: situation ?? undefined,
    genre: genre ?? undefined,
    region: region ?? undefined,
    decade: decade ?? undefined,
    tempo: tempo ?? undefined,
  });

  // Gemini가 분석한 장르를 기존 장르 앞에 합침 (소문자+하이픈 정규화, 중복 제거)
  if (genres) {
    const aiGenres = genres
      .split(",")
      .map((g) => g.trim().toLowerCase().replace(/\s+/g, "-"))
      .filter(Boolean);
    const merged = Array.from(new Set([...aiGenres, ...params.seed_genres]));
    params.seed_genres = merged.slice(0, 5);
  }

  try {
    const result = await getRecommendations(auth.accessToken, params);

    // rate limit으로 트랙을 못 가져온 경우 구분
    const rateLimited = result.debugLog.some((l) => l.includes("status=429"));
    if (result.tracks.length === 0 && rateLimited) {
      return NextResponse.json(
        // _debug에는 검색 쿼리와 Spotify 에러 본문이 들어 있어 프로덕션에서는 내보내지 않는다
        { error: "rate_limited", tracks: [], ...(IS_PRODUCTION ? {} : { _debug: result.debugLog }) },
        { status: 429 }
      );
    }

    const response = {
      tracks: result.tracks,
      params,
    };
    if (result.tracks.length > 0) setCache(cacheKey, response, CACHE_TTL);
    return NextResponse.json(IS_PRODUCTION ? response : { ...response, _debug: result.debugLog });
  } catch (err) {
    console.error("[recommendations] Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
