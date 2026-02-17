import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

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
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { message, currentDisliked = [], currentLiked = [] } = body;
    if (!message) {
      return NextResponse.json({ error: "message 필요" }, { status: 400 });
    }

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
      return NextResponse.json({
        response: "앗, 잠깐 머리가 복잡해졌어. 다시 말해줄래?",
        dislikedGenres: currentDisliked,
        favoriteGenres: currentLiked,
      });
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // JSON 파싱 (실패 시 폴백)
    let result: {
      response: string;
      addDisliked?: string[];
      removeDisliked?: string[];
      addLiked?: string[];
      suggestRecommend?: boolean;
    };

    try {
      const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      result = JSON.parse(jsonStr);
    } catch {
      // JSON 파싱 실패 시 Gemini 텍스트를 그대로 응답으로 사용
      result = { response: text.slice(0, 200) || "알겠어! 기억해둘게." };
    }

    // 변경할 게 있을 때만 MongoDB 업데이트
    const hasChanges =
      (result.addDisliked?.length ?? 0) > 0 ||
      (result.addLiked?.length ?? 0) > 0 ||
      (result.removeDisliked?.length ?? 0) > 0;

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const filter = { spotifyId: session.user.id };

    if (hasChanges) {
      // 1) 제거
      if (result.removeDisliked?.length) {
        await db.collection(COLLECTION).updateOne(filter, {
          $pull: { "moodyProfile.dislikedGenres": { $in: result.removeDisliked } } as any,
        });
      }

      // 2) 추가
      const addOps: Record<string, unknown> = {};
      if (result.addDisliked?.length) {
        addOps["moodyProfile.dislikedGenres"] = { $each: result.addDisliked };
      }
      if (result.addLiked?.length) {
        addOps["moodyProfile.favoriteGenres"] = { $each: result.addLiked };
      }

      if (Object.keys(addOps).length) {
        await db.collection(COLLECTION).updateOne(
          filter,
          {
            $addToSet: addOps,
            $set: { updatedAt: new Date() },
            $setOnInsert: { spotifyId: session.user.id },
          },
          { upsert: true }
        );
      }
    }

    // 현재 프로필 반환
    const prefs = await db.collection(COLLECTION).findOne(filter);

    return NextResponse.json({
      response: result.response || "알겠어! 기억해둘게.",
      suggestRecommend: result.suggestRecommend ?? false,
      dislikedGenres: prefs?.moodyProfile?.dislikedGenres ?? [],
      favoriteGenres: prefs?.moodyProfile?.favoriteGenres ?? [],
    });
  } catch (err) {
    console.error("[moody-remember] Error:", err);
    return NextResponse.json({
      response: "앗, 뭔가 꼬였어. 다시 한번 말해줄래?",
      dislikedGenres: [],
      favoriteGenres: [],
    });
  }
}
