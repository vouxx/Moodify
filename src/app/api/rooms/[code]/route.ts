import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { deleteRoom, getRoom, setRoomCurrentTrack } from "@/lib/db/rooms";
import { isPlainObject, isString } from "@/lib/validate";

const ROOM_CODE_RE = /^[A-Z0-9]{6}$/;

function normalizeRoomCode(raw: string): string | null {
  const code = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  return ROOM_CODE_RE.test(code) ? code : null;
}

type CurrentTrackInput = {
  uri: string;
  name: string;
  artist: string;
  albumImage: string;
  position: number;
  isPlaying: boolean;
};

/**
 * 호스트가 보내는 재생 상태 검증. 참가자 화면에 그대로 뿌려지는 값이므로
 * 알려진 필드만, 기대한 타입/크기일 때만 통과시킨다. 형식이 틀리면 null.
 */
function parseCurrentTrack(value: unknown): CurrentTrackInput | null {
  if (!isPlainObject(value)) return null;
  const { uri, name, artist, albumImage, position, isPlaying } = value;
  if (typeof uri !== "string" || !/^spotify:[a-z]+:[A-Za-z0-9]{1,64}$/.test(uri)) return null;
  if (!isString(name ?? "", 300) || !isString(artist ?? "", 500)) return null;
  const image = albumImage ?? "";
  if (!isString(image, 500) || (image !== "" && !image.startsWith("https://"))) return null;
  if (typeof position !== "number" || !Number.isFinite(position) || position < 0) return null;
  if (typeof isPlaying !== "boolean") return null;
  return {
    uri,
    name: (name ?? "") as string,
    artist: (artist ?? "") as string,
    albumImage: image,
    position,
    isPlaying,
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const code = normalizeRoomCode((await params).code);
  if (!code) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  try {
    const room = await getRoom(code);

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (err) {
    console.error("[rooms/code] GET error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const code = normalizeRoomCode((await params).code);
  if (!code) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  try {
    const body = await req.json().catch(() => null);
    const rawTrack = isPlainObject(body) ? body.currentTrack : undefined;
    // null은 "재생 중인 곡 없음"으로 허용
    const currentTrack = rawTrack === null ? null : parseCurrentTrack(rawTrack);
    if (rawTrack !== null && !currentTrack) {
      return NextResponse.json({ error: "Invalid currentTrack" }, { status: 400 });
    }

    const updated = await setRoomCurrentTrack(
      code,
      auth.spotifyId,
      currentTrack ? { ...currentTrack, updatedAt: Date.now() } : null,
    );

    if (!updated) {
      return NextResponse.json({ error: "Not host" }, { status: 403 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[rooms/code] PUT error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const code = normalizeRoomCode((await params).code);
  if (!code) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  try {
    const deleted = await deleteRoom(code, auth.spotifyId);

    if (!deleted) {
      // 방이 없는지(404), 호스트가 아닌지(403) 구분
      const exists = await getRoom(code);
      return exists
        ? NextResponse.json({ error: "Not host" }, { status: 403 })
        : NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[rooms/code] DELETE error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
