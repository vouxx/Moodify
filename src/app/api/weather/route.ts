import { NextRequest, NextResponse } from "next/server";
import { getWeatherByCoords, type WeatherData } from "@/lib/weather";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// 게스트 모드(비로그인)에서도 홈 화면이 날씨를 조회하므로 인증은 요구하지 않는다.
// 대신 좌표 검증 + 좌표 단위 캐시 + IP 기준 rate limit으로 OpenWeatherMap 쿼터를 보호한다.
const RATE_LIMIT = 20; // IP당 분당 호출 수
const RATE_WINDOW_MS = 60 * 1000;
const CACHE_TTL = 10 * 60 * 1000; // 10분
const CACHE_MAX = 300;
// 공용 LRU(cache.ts)와 분리 — 비인증 요청이 유저별 캐시를 밀어내지 못하게 함
const weatherCache = new Map<string, { data: WeatherData; expiresAt: number }>();

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json(
      { error: "lat and lon are required" },
      { status: 400 }
    );
  }

  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (
    !Number.isFinite(latNum) || !Number.isFinite(lonNum) ||
    latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180
  ) {
    return NextResponse.json(
      { error: "lat and lon must be valid coordinates" },
      { status: 400 }
    );
  }

  // 소수 2자리(약 1km)로 반올림 — 같은 지역 요청은 캐시 하나를 공유
  const latKey = latNum.toFixed(2);
  const lonKey = lonNum.toFixed(2);
  const cacheKey = `${latKey},${lonKey}`;
  const cached = weatherCache.get(cacheKey);
  if (cached) {
    if (Date.now() < cached.expiresAt) return NextResponse.json(cached.data);
    weatherCache.delete(cacheKey);
  }

  const limit = checkRateLimit(`weather:${getClientIp(req.headers)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const weather = await getWeatherByCoords(Number(latKey), Number(lonKey));
    weatherCache.set(cacheKey, { data: weather, expiresAt: Date.now() + CACHE_TTL });
    if (weatherCache.size > CACHE_MAX) {
      const oldest = weatherCache.keys().next().value;
      if (oldest !== undefined) weatherCache.delete(oldest);
    }
    return NextResponse.json(weather);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch weather" },
      { status: 500 }
    );
  }
}
