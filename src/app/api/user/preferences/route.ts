import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

const DB_NAME = "moodify";
const COLLECTION = "user_preferences";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const prefs = await db
      .collection(COLLECTION)
      .findOne({ spotifyId: session.user.id });

    return NextResponse.json({
      preferences: prefs ?? {
        theme: "dark",
        crossfadeDuration: 0,
        volume: 100,
        shuffle: false,
        repeat: "off",
      },
    });
  } catch (err) {
    console.error("[user/preferences] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { theme, crossfadeDuration, volume, shuffle, repeat, moodyProfile, blacklist, pinnedPlaylists, djMode } = body;

    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (theme === "dark" || theme === "light") update.theme = theme;
    if (typeof crossfadeDuration === "number") update.crossfadeDuration = crossfadeDuration;
    if (typeof volume === "number") update.volume = volume;
    if (typeof shuffle === "boolean") update.shuffle = shuffle;
    if (repeat === "off" || repeat === "all" || repeat === "one") update.repeat = repeat;
    if (moodyProfile && typeof moodyProfile === "object") {
      for (const [key, value] of Object.entries(moodyProfile)) {
        update[`moodyProfile.${key}`] = value;
      }
    }
    if (blacklist && typeof blacklist === "object") update.blacklist = blacklist;
    if (Array.isArray(pinnedPlaylists)) update.pinnedPlaylists = pinnedPlaylists;
    if (typeof djMode === "boolean") update.djMode = djMode;

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db.collection(COLLECTION).updateOne(
      { spotifyId: session.user.id },
      { $set: update, $setOnInsert: { spotifyId: session.user.id } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[user/preferences] PUT error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
