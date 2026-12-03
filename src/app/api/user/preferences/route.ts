import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";
import { ensureIndexes } from "@/lib/mongoIndexes";
import { isPlainObject, isString, isStringArray } from "@/lib/validate";

const MAX_LIST_ITEMS = 50;
const MAX_KEY_LENGTH = 40;
const MAX_BLACKLIST_ITEMS = 500;
const MAX_PINNED = 200;

type BlacklistItem = { id: string; name: string };

/** [{id, name}] 형태만 통과 (필요한 필드만 복사) */
function parseBlacklistItems(value: unknown): BlacklistItem[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_BLACKLIST_ITEMS) return null;
  const items: BlacklistItem[] = [];
  for (const v of value) {
    if (!isPlainObject(v) || !isString(v.id, 64) || !v.id || !isString(v.name, 300)) return null;
    items.push({ id: v.id, name: v.name });
  }
  return items;
}

/**
 * moodyProfile은 알려진 필드만, 기대한 타입일 때만 저장한다.
 * (임의 키/객체를 그대로 $set하면 문서가 무제한으로 커지고 다른 경로를 덮어쓸 수 있음)
 * 반환값이 null이면 형식 오류.
 */
function parseMoodyProfile(value: Record<string, unknown>): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};

  if ("nickname" in value) {
    // null은 닉네임 삭제 용도로 클라이언트가 보냄
    if (value.nickname !== null && value.nickname !== undefined && !isString(value.nickname, MAX_KEY_LENGTH)) return null;
    if (value.nickname !== undefined) out.nickname = value.nickname;
  }
  for (const key of ["favoriteGenres", "dislikedGenres", "listeningSituations"] as const) {
    if (value[key] === undefined) continue;
    if (!isStringArray(value[key], MAX_LIST_ITEMS, MAX_KEY_LENGTH)) return null;
    out[key] = value[key];
  }
  if (value.moodPreference !== undefined) {
    if (value.moodPreference !== null && !isString(value.moodPreference, MAX_KEY_LENGTH)) return null;
    out.moodPreference = value.moodPreference;
  }
  if (value.onboardingDone !== undefined) {
    if (typeof value.onboardingDone !== "boolean") return null;
    out.onboardingDone = value.onboardingDone;
  }
  // updatedAt은 클라이언트 값 대신 서버 시각 사용
  if (Object.keys(out).length > 0) out.updatedAt = new Date();
  return out;
}

const DB_NAME = "moodify";
const COLLECTION = "user_preferences";

export async function GET() {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const prefs = await db
      .collection(COLLECTION)
      .findOne({ spotifyId: auth.spotifyId });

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
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!isPlainObject(body)) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }
    const { theme, crossfadeDuration, volume, shuffle, repeat, moodyProfile, blacklist, pinnedPlaylists, djMode } = body;

    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (theme === "dark" || theme === "light") update.theme = theme;
    if (typeof crossfadeDuration === "number" && crossfadeDuration >= 0 && crossfadeDuration <= 60) {
      update.crossfadeDuration = crossfadeDuration;
    }
    if (typeof volume === "number" && volume >= 0 && volume <= 100) update.volume = volume;
    if (typeof shuffle === "boolean") update.shuffle = shuffle;
    if (repeat === "off" || repeat === "all" || repeat === "one") update.repeat = repeat;
    if (moodyProfile !== undefined && moodyProfile !== null) {
      const parsed = isPlainObject(moodyProfile) ? parseMoodyProfile(moodyProfile) : null;
      if (!parsed) {
        return NextResponse.json({ error: "Invalid moodyProfile" }, { status: 400 });
      }
      for (const [key, value] of Object.entries(parsed)) {
        update[`moodyProfile.${key}`] = value;
      }
    }
    if (blacklist !== undefined && blacklist !== null) {
      const artists = isPlainObject(blacklist) ? parseBlacklistItems(blacklist.artists) : null;
      const tracks = isPlainObject(blacklist) ? parseBlacklistItems(blacklist.tracks) : null;
      if (!artists || !tracks) {
        return NextResponse.json({ error: "Invalid blacklist" }, { status: 400 });
      }
      update.blacklist = { artists, tracks };
    }
    if (pinnedPlaylists !== undefined && pinnedPlaylists !== null) {
      if (!isStringArray(pinnedPlaylists, MAX_PINNED, 64)) {
        return NextResponse.json({ error: "Invalid pinnedPlaylists" }, { status: 400 });
      }
      update.pinnedPlaylists = pinnedPlaylists;
    }
    if (typeof djMode === "boolean") update.djMode = djMode;

    // unique 인덱스가 있어야 동시 upsert에서 같은 유저 문서가 두 개 생기지 않는다
    await ensureIndexes();

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db.collection(COLLECTION).updateOne(
      { spotifyId: auth.spotifyId },
      { $set: update, $setOnInsert: { spotifyId: auth.spotifyId } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[user/preferences] PUT error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
