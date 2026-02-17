import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

const DB_NAME = "moodify";
const COLLECTION = "rooms";

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);

    // 유니크 코드 생성
    let code = generateCode();
    let exists = await collection.findOne({ code });
    let attempts = 0;
    while (exists && attempts < 10) {
      code = generateCode();
      exists = await collection.findOne({ code });
      attempts++;
    }

    const room = {
      code,
      hostSpotifyId: session.user.id,
      hostName: session.user.name || "호스트",
      participants: [{ spotifyId: session.user.id, name: session.user.name || "호스트" }],
      currentTrack: null,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24시간 후 만료
    };

    await collection.insertOne(room);
    // TTL 인덱스 (이미 있으면 무시)
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => {});

    return NextResponse.json({ code, room });
  } catch (err) {
    console.error("[rooms] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const rooms = await db
      .collection(COLLECTION)
      .find({
        $or: [
          { hostSpotifyId: session.user.id },
          { "participants.spotifyId": session.user.id },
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
