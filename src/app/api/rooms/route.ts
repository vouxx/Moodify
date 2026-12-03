import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { randomInt } from "crypto";
import clientPromise from "@/lib/mongodb";
import { ensureIndexes } from "@/lib/mongoIndexes";

const MAX_CODE_ATTEMPTS = 5;

const DB_NAME = "moodify";
const COLLECTION = "rooms";

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    // 코드가 곧 입장 권한이므로 예측 가능한 Math.random 대신 CSPRNG 사용
    code += chars[randomInt(chars.length)];
  }
  return code;
}

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);

    await ensureIndexes();

    // 유니크 코드 생성: code unique 인덱스에 맡기고, 충돌(11000)이면 새 코드로 재시도
    let room = null;
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS && !room; attempt++) {
      const candidate = {
        code: generateCode(),
        hostSpotifyId: auth.spotifyId,
        hostName: auth.name || "호스트",
        participants: [{ spotifyId: auth.spotifyId, name: auth.name || "호스트" }],
        currentTrack: null,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24시간 후 만료
      };
      // unique 인덱스 생성이 실패한 환경을 대비해 사전 확인도 유지
      if (await collection.findOne({ code: candidate.code }, { projection: { _id: 1 } })) continue;
      try {
        await collection.insertOne(candidate);
        room = candidate;
      } catch (err) {
        if ((err as { code?: number })?.code !== 11000) throw err;
      }
    }
    if (!room) {
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
    const code = room.code;

    // TTL 인덱스 (이미 있으면 무시)
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => {});

    return NextResponse.json({ code, room });
  } catch (err) {
    console.error("[rooms] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET() {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const rooms = await db
      .collection(COLLECTION)
      .find({
        $or: [
          { hostSpotifyId: auth.spotifyId },
          { "participants.spotifyId": auth.spotifyId },
        ],
        expiresAt: { $gt: new Date() },
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({ rooms });
  } catch (err) {
    console.error("[rooms] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
