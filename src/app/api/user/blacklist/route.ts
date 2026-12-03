import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { getPreferences, mutatePreferences } from "@/lib/db/preferences";
import { isNonEmptyString, isOneOf, isPlainObject } from "@/lib/validate";

const VALID_TYPES = ["artist", "track"] as const;
const MAX_ITEMS = 500; // 종류별 최대 개수
const MAX_ID_LENGTH = 64;
const MAX_NAME_LENGTH = 300;

// GET: 블랙리스트 조회
export async function GET() {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const prefs = await getPreferences(auth.spotifyId);

    return NextResponse.json({
      blacklist: prefs?.blacklist ?? { artists: [], tracks: [] },
    });
  } catch (err) {
    console.error("[blacklist] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

// POST: 블랙리스트에 추가
export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const { type, id, name } = isPlainObject(body) ? body : ({} as Record<string, unknown>);
    if (!type || !id || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    // 문자열만 허용 (객체가 그대로 저장되지 않도록)
    if (
      !isOneOf(type, VALID_TYPES) ||
      !isNonEmptyString(id, MAX_ID_LENGTH) ||
      !isNonEmptyString(name, MAX_NAME_LENGTH)
    ) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const listKey = type === "artist" ? "artists" : "tracks";

    // 행 잠금 안에서 개수 확인 + 추가 (무제한 증가 방지, 같은 id 중복 추가 방지)
    let full = false;
    await mutatePreferences(auth.spotifyId, (data) => {
      const blacklist = isPlainObject(data.blacklist) ? data.blacklist : {};
      const current: { id: string; name: string }[] = Array.isArray(blacklist[listKey]) ? blacklist[listKey] : [];
      if (current.some((item) => item?.id === id)) return null;
      if (current.length >= MAX_ITEMS) {
        full = true;
        return null;
      }
      return { ...data, blacklist: { ...blacklist, [listKey]: [...current, { id, name }] } };
    });
    if (full) {
      return NextResponse.json({ error: "Blacklist is full" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[blacklist] POST error:", err);
    return NextResponse.json({ error: "Failed to add" }, { status: 500 });
  }
}

// DELETE: 블랙리스트에서 제거
export async function DELETE(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const { type, id } = isPlainObject(body) ? body : ({} as Record<string, unknown>);
    if (!type || !id) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    if (!isOneOf(type, VALID_TYPES) || !isNonEmptyString(id, MAX_ID_LENGTH)) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const listKey = type === "artist" ? "artists" : "tracks";

    await mutatePreferences(
      auth.spotifyId,
      (data) => {
        const current = data.blacklist?.[listKey];
        if (!Array.isArray(current)) return null;
        const next = current.filter((item: { id?: string }) => item?.id !== id);
        if (next.length === current.length) return null;
        return { ...data, blacklist: { ...data.blacklist, [listKey]: next } };
      },
      { upsert: false },
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[blacklist] DELETE error:", err);
    return NextResponse.json({ error: "Failed to remove" }, { status: 500 });
  }
}
