import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";
import { ensureIndexes } from "@/lib/mongoIndexes";
import { isOneOf, isPlainObject, isStringArray } from "@/lib/validate";
import type { MoodHistoryEntry, MoodHistorySummary } from "@/types/moodHistory";

const DB_NAME = "moodify";
const COLLECTION = "mood_history";
const VALID_MODES = ["auto", "manual", "quiz", "chat"] as const;
// mood/feeling/situation/weather는 "energetic", "r-n-b" 같은 짧은 키 값만 허용
// (객체가 들어오면 Mongo 쿼리 연산자로 해석될 수 있으므로 문자열만 통과)
const KEY_RE = /^[A-Za-z0-9_-]{1,40}$/;
const isKey = (v: unknown): v is string => typeof v === "string" && KEY_RE.test(v);

export async function GET() {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);
    void ensureIndexes();

    // 최근 30개 기록
    const recentEntries = (await col
      .find({ spotifyId: auth.spotifyId })
      .sort({ timestamp: -1 })
      .limit(30)
      .toArray()) as unknown as MoodHistoryEntry[];

    // 무드 분포 계산
    const moodCounts = new Map<string, number>();
    for (const entry of recentEntries) {
      moodCounts.set(entry.mood, (moodCounts.get(entry.mood) ?? 0) + 1);
    }
    const moodDistribution = [...moodCounts.entries()]
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count);

    // 7일 전 기록 찾기 (+-12시간 범위)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekAgoStart = new Date(weekAgo.getTime() - 12 * 60 * 60 * 1000);
    const weekAgoEnd = new Date(weekAgo.getTime() + 12 * 60 * 60 * 1000);

    const weekAgoEntry = (await col.findOne({
      spotifyId: auth.spotifyId,
      timestamp: { $gte: weekAgoStart, $lte: weekAgoEnd },
    })) as unknown as MoodHistoryEntry | null;

    const result: MoodHistorySummary = {
      recentEntries,
      moodDistribution,
      weekAgoEntry: weekAgoEntry ?? undefined,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[mood-history] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!isPlainObject(body)) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const { mood, feeling, situation, genres, mode, trackCount, weather } = body;

    if (!mood || !feeling || !mode) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (
      !isKey(mood) ||
      !isKey(feeling) ||
      !isOneOf(mode, VALID_MODES) ||
      (situation != null && situation !== "" && !isKey(situation)) ||
      (weather != null && weather !== "" && !isKey(weather)) ||
      (genres != null && !isStringArray(genres, 10, 40)) ||
      (trackCount != null &&
        (typeof trackCount !== "number" || !Number.isFinite(trackCount) || trackCount < 0 || trackCount > 1000))
    ) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);

    await ensureIndexes();

    // 중복 방지: 같은 mood+feeling+mode 조합이 1분 이내에 저장된 적 있으면 스킵
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recent = await col.findOne({
      spotifyId: auth.spotifyId,
      mood,
      feeling,
      mode,
      timestamp: { $gte: oneMinuteAgo },
    });

    if (recent) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const entry: Omit<MoodHistoryEntry, "_id"> = {
      spotifyId: auth.spotifyId,
      mood,
      feeling,
      situation: (situation as string) || undefined,
      genres: (genres as string[] | undefined) || undefined,
      mode,
      trackCount: typeof trackCount === "number" ? Math.floor(trackCount) : 0,
      weather: (weather as string) || undefined,
      timestamp: new Date(),
    };

    await col.insertOne(entry);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[mood-history] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
