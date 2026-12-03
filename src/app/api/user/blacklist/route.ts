import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";
import { ensureIndexes } from "@/lib/mongoIndexes";
import { isNonEmptyString, isOneOf, isPlainObject } from "@/lib/validate";

const VALID_TYPES = ["artist", "track"] as const;
const MAX_ITEMS = 500; // 종류별 최대 개수
const MAX_ID_LENGTH = 64;
const MAX_NAME_LENGTH = 300;

const DB_NAME = "moodify";
const COLLECTION = "user_preferences";

// GET: 블랙리스트 조회
export async function GET() {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const prefs = await db.collection(COLLECTION).findOne({ spotifyId: auth.spotifyId });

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
    // 문자열만 허용 (객체가 그대로 저장되거나 쿼리 연산자로 쓰이지 않도록)
    if (
      !isOneOf(type, VALID_TYPES) ||
      !isNonEmptyString(id, MAX_ID_LENGTH) ||
      !isNonEmptyString(name, MAX_NAME_LENGTH)
    ) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const listKey = type === "artist" ? "artists" : "tracks";
    const field = `blacklist.${listKey}`;

    await ensureIndexes();

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // 무제한 증가 방지 (동시 요청에서는 약간 넘을 수 있는 soft cap)
    const existing = await db
      .collection(COLLECTION)
      .findOne({ spotifyId: auth.spotifyId }, { projection: { [field]: 1 } });
    const current = existing?.blacklist?.[listKey];
    if (Array.isArray(current) && current.length >= MAX_ITEMS) {
      return NextResponse.json({ error: "Blacklist is full" }, { status: 400 });
    }
    await db.collection(COLLECTION).updateOne(
      { spotifyId: auth.spotifyId },
      {
        $addToSet: { [field]: { id, name } },
        $setOnInsert: { spotifyId: auth.spotifyId },
      },
      { upsert: true }
    );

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
    // id가 객체면 $pull 조건에서 쿼리 연산자({"$ne": ...})로 해석되므로 문자열만 허용
    if (!isOneOf(type, VALID_TYPES) || !isNonEmptyString(id, MAX_ID_LENGTH)) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const field = type === "artist" ? "blacklist.artists" : "blacklist.tracks";

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db.collection(COLLECTION).updateOne(
      { spotifyId: auth.spotifyId },
      { $pull: { [field]: { id } } as any }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[blacklist] DELETE error:", err);
    return NextResponse.json({ error: "Failed to remove" }, { status: 500 });
  }
}
