import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { randomInt } from "crypto";
import { createRoom, deleteExpiredRooms, listRoomsForUser } from "@/lib/db/rooms";

const MAX_CODE_ATTEMPTS = 5;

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
    // 만료된 방 정리 (실패해도 방 생성은 진행)
    await deleteExpiredRooms().catch(() => {});

    // 유니크 코드 생성: code 기본 키에 맡기고, 충돌이면 새 코드로 재시도
    let room = null;
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS && !room; attempt++) {
      room = await createRoom({
        code: generateCode(),
        hostSpotifyId: auth.spotifyId,
        hostName: auth.name || "호스트",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24시간 후 만료
      });
    }
    if (!room) {
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
    const code = room.code;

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
    const rooms = await listRoomsForUser(auth.spotifyId, 10);

    return NextResponse.json({ rooms });
  } catch (err) {
    console.error("[rooms] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
