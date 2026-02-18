import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import type { MoodHistoryEntry, MoodHistorySummary } from "@/types/moodHistory";

const DB_NAME = "moodify";
const COLLECTION = "mood_history";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);

    // 최근 30개 기록
    const recentEntries = (await col
      .find({ spotifyId: session.user.id })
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
      spotifyId: session.user.id,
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
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { mood, feeling, situation, genres, mode, trackCount, weather } = body;

    if (!mood || !feeling || !mode) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);

    // 중복 방지: 같은 mood+feeling+mode 조합이 1분 이내에 저장된 적 있으면 스킵
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recent = await col.findOne({
      spotifyId: session.user.id,
      mood,
      feeling,
      mode,
      timestamp: { $gte: oneMinuteAgo },
    });

    if (recent) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const entry: Omit<MoodHistoryEntry, "_id"> = {
      spotifyId: session.user.id,
      mood,
      feeling,
      situation: situation || undefined,
      genres: genres || undefined,
      mode,
      trackCount: trackCount ?? 0,
      weather: weather || undefined,
      timestamp: new Date(),
    };

    await col.insertOne(entry);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[mood-history] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
