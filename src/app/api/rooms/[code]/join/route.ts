import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";

const DB_NAME = "moodify";
const COLLECTION = "rooms";
const MAX_PARTICIPANTS = 8;

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const code = (await params).code.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);
    const now = new Date();

    // 조회 후 push 하면 동시 요청에서 정원 초과·중복 참가가 생기므로,
    // "만료 전 + 미참가 + 정원 미만" 조건을 필터에 넣어 한 번의 원자적 업데이트로 처리
    const result = await collection.updateOne(
      {
        code,
        expiresAt: { $gt: now },
        "participants.spotifyId": { $ne: auth.spotifyId },
        [`participants.${MAX_PARTICIPANTS - 1}`]: { $exists: false },
      },
      {
        $push: {
          participants: {
            spotifyId: auth.spotifyId,
            name: auth.name || "참여자",
          },
        } as any,
      }
    );

    const room = await collection.findOne({ code });

    // TTL 삭제는 최대 1분 정도 지연되므로 만료 여부를 직접 확인
    if (!room || !(room.expiresAt instanceof Date) || room.expiresAt <= now) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (result.modifiedCount === 0) {
      const alreadyJoined = (room.participants ?? []).some(
        (p: any) => p.spotifyId === auth.spotifyId
      );
      if (!alreadyJoined) {
        return NextResponse.json({ error: "Room is full" }, { status: 400 });
      }
    }

    return NextResponse.json({ ok: true, room });
  } catch (err) {
    console.error("[rooms/join] POST error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
