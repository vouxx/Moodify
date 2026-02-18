import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import type { MonthData } from "@/types/diary";

const DB_NAME = "moodify";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1), 10);

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // 해당 월의 시작/끝
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    // mood_history에서 해당 월의 기록 조회
    const entries = await db
      .collection("mood_history")
      .find({
        spotifyId: session.user.id,
        timestamp: { $gte: startDate, $lt: endDate },
      })
      .sort({ timestamp: 1 })
      .toArray();

    // 일별 그룹화
    const days: MonthData["days"] = {};
    for (const entry of entries) {
      const ts = new Date(entry.timestamp);
      const dateKey = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, "0")}-${String(ts.getDate()).padStart(2, "0")}`;
      if (!days[dateKey]) {
        days[dateKey] = { moods: [], entryCount: 0 };
      }
      days[dateKey].entryCount++;
      if (entry.mood && !days[dateKey].moods.includes(entry.mood as string)) {
        days[dateKey].moods.push(entry.mood as string);
      }
    }

    // diary_notes에서 해당 월의 메모 조회
    const datePrefix = `${year}-${String(month).padStart(2, "0")}`;
    const notesDocs = await db
      .collection("diary_notes")
      .find({
        spotifyId: session.user.id,
        date: { $regex: `^${datePrefix}` },
      })
      .toArray();

    const notes: MonthData["notes"] = {};
    const diaryMoods: MonthData["diaryMoods"] = {};
    for (const doc of notesDocs) {
      notes[doc.date as string] = doc.note as string;
      if (doc.mood) diaryMoods[doc.date as string] = doc.mood as string;
    }

    // diary_notes의 무드도 days에 합산
    for (const [dateKey, mood] of Object.entries(diaryMoods)) {
      if (!days[dateKey]) {
        days[dateKey] = { moods: [], entryCount: 0 };
      }
      if (!days[dateKey].moods.includes(mood)) {
        days[dateKey].moods.push(mood);
      }
    }

    const result: MonthData = { days, notes, diaryMoods };
    return NextResponse.json(result);
  } catch (err) {
    console.error("[diary] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { date, note, mood } = body;

    if (!date || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Invalid date format (YYYY-MM-DD)" }, { status: 400 });
    }
    if (typeof note !== "string") {
      return NextResponse.json({ error: "note is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    if (note.trim() === "" && !mood) {
      // 빈 메모 + 무드 없으면 삭제
      await db.collection("diary_notes").deleteOne({
        spotifyId: session.user.id,
        date,
      });
    } else {
      const setFields: Record<string, unknown> = { updatedAt: new Date() };
      if (note.trim()) setFields.note = note.trim();
      else setFields.note = "";
      if (mood) setFields.mood = mood;
      else setFields.mood = null;

      await db.collection("diary_notes").updateOne(
        { spotifyId: session.user.id, date },
        {
          $set: setFields,
          $setOnInsert: { spotifyId: session.user.id, date },
        },
        { upsert: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[diary] PUT error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
