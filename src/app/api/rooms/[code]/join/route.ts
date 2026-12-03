import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getRoom, joinRoom } from "@/lib/db/rooms";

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
    // "만료 전 + 미참가 + 정원 미만"일 때만 추가된다 (한 문장으로 원자적 처리)
    const joined = await joinRoom(
      code,
      { spotifyId: auth.spotifyId, name: auth.name || "참여자" },
      MAX_PARTICIPANTS,
    );

    // 만료된 방은 조회되지 않는다
    const room = await getRoom(code);
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (!joined) {
      const alreadyJoined = room.participants.some((p) => p.spotifyId === auth.spotifyId);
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
