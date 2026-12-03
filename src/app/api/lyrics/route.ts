import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// 인증 없이 열려 있는 라우트(외부 무료 API 프록시)이므로 입력 크기와 호출 빈도만 제한한다.
const RATE_LIMIT = 60; // IP당 분당 호출 수
const RATE_WINDOW_MS = 60 * 1000;
const MAX_PARAM_LENGTH = 300;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const artist = searchParams.get("artist");
  const title = searchParams.get("title");
  const duration = searchParams.get("duration");

  if (!artist || !title) {
    return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
  }

  const durationNum = duration ? Number(duration) : null;
  if (
    artist.length > MAX_PARAM_LENGTH ||
    title.length > MAX_PARAM_LENGTH ||
    (durationNum !== null && (!Number.isFinite(durationNum) || durationNum < 0 || durationNum > 86400))
  ) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const limit = checkRateLimit(`lyrics:${getClientIp(req.headers)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json(
      { syncedLyrics: null, plainLyrics: null, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const params = new URLSearchParams({
      artist_name: artist,
      track_name: title,
      ...(durationNum !== null ? { duration: String(Math.round(durationNum)) } : {}),
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(`https://lrclib.net/api/get?${params}`, {
      headers: { "User-Agent": "Moodify/1.0" },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
    }

    const data = await res.json();
    return NextResponse.json({
      syncedLyrics: data.syncedLyrics ?? null,
      plainLyrics: data.plainLyrics ?? null,
    });
  } catch {
    return NextResponse.json({ syncedLyrics: null, plainLyrics: null });
  }
}
