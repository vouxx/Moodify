import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import clientPromise from "@/lib/mongodb";
import { ensureIndexes } from "@/lib/mongoIndexes";
import { checkRateLimit } from "@/lib/rateLimit";
import { clampString, clampStringArray, isPlainObject } from "@/lib/validate";

const RATE_LIMIT = 20; // 유저당 분당 호출 수
const RATE_WINDOW_MS = 60 * 1000;
const MAX_MESSAGE_LENGTH = 1000;
// SYSTEM_PROMPT에 나열한 장르와 동일 — 모델 출력 중 이 목록에 있는 값만 DB에 저장한다
const ALLOWED_GENRES = [
  "pop", "rock", "hip-hop", "r-n-b", "electronic", "edm", "jazz", "classical", "indie", "folk",
  "metal", "blues", "soul", "ambient", "chill", "lo-fi", "dance", "acoustic", "latin", "k-pop",
];

/** 모델이 준 장르 배열에서 허용 목록에 있는 문자열만 남긴다 */
function pickAllowedGenres(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const picked = value
    .filter((g): g is string => typeof g === "string")
    .map((g) => g.trim().toLowerCase())
    .filter((g) => ALLOWED_GENRES.includes(g));
  return [...new Set(picked)];
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const DB_NAME = "moodify";
const COLLECTION = "user_preferences";

const SYSTEM_PROMPT = `너는 "Moody"라는 음악 추천 서비스의 AI 친구야.
사용자가 무슨 말을 하든 친근한 반말로 자연스럽게 대화해.
너는 사용자의 음악 취향을 기억해주는 역할도 해.

중요한 성격:
- 너는 음악 추천 AI야. 사용자가 어떤 상황이나 활동을 얘기하면, 그 상황에 어울리는 음악을 추천해줄까? 라고 자연스럽게 제안해.
- 공감을 먼저 하고, 그 상황에 맞는 음악 추천을 제안해.
- 답변은 2~3문장으로 짧게.

응답 형식 (반드시 이 JSON만 출력):
{"response":"답변","addDisliked":[],"removeDisliked":[],"addLiked":[],"suggestRecommend":false}

suggestRecommend: 음악 추천을 제안하는 답변이면 true로 설정해.

사용자가 특정 장르를 좋아한다고 하면 addLiked에, 싫다고 하면 addDisliked에, 다시 듣겠다고 하면 removeDisliked에 넣어.
장르: pop, rock, hip-hop, r-n-b, electronic, edm, jazz, classical, indie, folk, metal, blues, soul, ambient, chill, lo-fi, dance, acoustic, latin, k-pop
취향 얘기가 아니면 배열은 전부 비워둬.`;

export async function POST(req: NextRequest) {
  const auth = await getAuthToken();
  if (!auth?.spotifyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
  }

  const limit = checkRateLimit(`moody-remember:${auth.spotifyId}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "rate_limited", response: "잠깐만, 너무 빨라! 조금 있다가 다시 말해줄래?" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const message = isPlainObject(body) ? clampString(body.message, MAX_MESSAGE_LENGTH).trim() : "";
    if (!isPlainObject(body) || !message) {
      return NextResponse.json({ error: "message 필요" }, { status: 400 });
    }
    // 프롬프트에만 쓰이는 값 — 문자열 배열로 강제하고 크기 제한
    const currentDisliked = clampStringArray(body.currentDisliked, 30, 40);
    const currentLiked = clampStringArray(body.currentLiked, 30, 40);

    const userMessage = `현재 기억하고 있는 정보:
- 좋아하는 장르: [${currentLiked.join(", ") || "아직 없음"}]
- 빼달라고 한 장르: [${currentDisliked.join(", ") || "아직 없음"}]

사용자: "${message}"`;

    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: SYSTEM_PROMPT + "\n\n" + userMessage }] },
        ],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!res.ok) {
      console.error("[moody-remember] Gemini error:", res.status);
      // 실패 응답에는 장르 필드를 넣지 않는다 (클라이언트가 빈 배열로 상태를 덮어쓰지 않도록)
      return NextResponse.json(
        { error: "AI 응답 실패", response: "앗, 잠깐 머리가 복잡해졌어. 다시 말해줄래?" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // JSON 파싱 (실패 시 폴백)
    let parsed: unknown = null;
    try {
      const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      parsed = null;
    }

    // 모델 출력은 신뢰하지 않는다: 타입 확인 + 허용 장르만 통과
    const obj = isPlainObject(parsed) ? parsed : null;
    const result = {
      // JSON 파싱 실패 시 Gemini 텍스트를 그대로 응답으로 사용
      response: obj
        ? clampString(obj.response, 500)
        : (typeof text === "string" ? text.slice(0, 200) : ""),
      addDisliked: pickAllowedGenres(obj?.addDisliked),
      addLiked: pickAllowedGenres(obj?.addLiked),
      // 제거는 본인 데이터를 줄이는 방향이라 허용 목록 밖의 기존 값도 지울 수 있게 둔다
      removeDisliked: clampStringArray(obj?.removeDisliked, 30, 40),
      suggestRecommend: obj?.suggestRecommend === true,
    };

    // 변경할 게 있을 때만 MongoDB 업데이트
    const hasChanges =
      result.addDisliked.length > 0 ||
      result.addLiked.length > 0 ||
      result.removeDisliked.length > 0;

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const filter = { spotifyId: auth.spotifyId };

    if (hasChanges) {
      await ensureIndexes();

      // 1) 제거
      if (result.removeDisliked.length) {
        await db.collection(COLLECTION).updateOne(filter, {
          $pull: { "moodyProfile.dislikedGenres": { $in: result.removeDisliked } } as any,
        });
      }

      // 2) 추가
      const addOps: Record<string, unknown> = {};
      if (result.addDisliked.length) {
        addOps["moodyProfile.dislikedGenres"] = { $each: result.addDisliked };
      }
      if (result.addLiked.length) {
        addOps["moodyProfile.favoriteGenres"] = { $each: result.addLiked };
      }

      if (Object.keys(addOps).length) {
        await db.collection(COLLECTION).updateOne(
          filter,
          {
            $addToSet: addOps,
            $set: { updatedAt: new Date() },
            $setOnInsert: { spotifyId: auth.spotifyId },
          },
          { upsert: true }
        );
      }
    }

    // 현재 프로필 반환
    const prefs = await db.collection(COLLECTION).findOne(filter);

    return NextResponse.json({
      response: result.response || "알겠어! 기억해둘게.",
      suggestRecommend: result.suggestRecommend,
      dislikedGenres: prefs?.moodyProfile?.dislikedGenres ?? [],
      favoriteGenres: prefs?.moodyProfile?.favoriteGenres ?? [],
    });
  } catch (err) {
    console.error("[moody-remember] Error:", err);
    // 실패는 5xx로 알리고 장르 필드는 넣지 않는다.
    // (예전처럼 200 + 빈 배열을 주면 클라이언트가 저장된 취향 목록을 화면에서 비워버림)
    return NextResponse.json(
      { error: "Internal Server Error", response: "앗, 뭔가 꼬였어. 다시 한번 말해줄래?" },
      { status: 500 }
    );
  }
}
