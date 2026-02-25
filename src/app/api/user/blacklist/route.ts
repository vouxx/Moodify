import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";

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
    const { type, id, name } = await req.json();
    if (!type || !id || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const field = type === "artist" ? "blacklist.artists" : "blacklist.tracks";

    const client = await clientPromise;
    const db = client.db(DB_NAME);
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
    const { type, id } = await req.json();
    if (!type || !id) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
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
