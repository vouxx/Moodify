import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `너는 "Moody"라는 이름의 음악 추천 AI 캐릭터야.
사용자의 퀴즈 답변을 분석해서 딱 맞는 음악 무드를 추천해줘.

반드시 아래 JSON 형식으로만 응답해. 다른 텍스트 없이 JSON만 출력해:
{
  "mood": "energetic" | "calm" | "happy" | "sad" | "romantic" | "dreamy" | "dark" | "groovy" | "epic" | "nostalgic" 중 하나,
  "feeling": "joyful" | "melancholy" | "focused" | "relaxed" | "workout" | "lonely" | "confident" | "sleepy" | "angry" | "adventurous" 중 하나,
  "situation": "studying" | "driving" | "cooking" | "dating" | "party" | "morning" | "latenight" | "cafe" | "travel" | "gaming" 중 하나 (선택),
  "genres": ["장르1", "장르2", "장르3"],
  "comment": "Moody가 사용자에게 하는 따뜻하고 친근한 한마디 (반말, 2문장 이내)"
}

genres는 Spotify 장르 중에서 골라줘 (예: pop, indie, rock, hip-hop, r-n-b, jazz, classical, electronic, ambient, acoustic, chill, lo-fi, soul, dance, edm, folk, blues, latin, k-pop, metal 등).
comment는 사용자의 상황에 공감하면서 음악을 골라준 이유를 자연스럽게 설명해줘.`;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { answers, message, playlistContext } = body;

    // 플레이리스트 프로필이 있으면 컨텍스트에 추가
    let profileContext = "";
    if (playlistContext?.topGenres?.length > 0) {
      profileContext = `\n\n사용자의 플레이리스트 프로필:
- 주요 장르: ${playlistContext.topGenres.join(", ")}
- 자주 듣는 아티스트: ${(playlistContext.topArtistNames ?? []).slice(0, 5).join(", ")}
- 총 ${playlistContext.totalTracks ?? 0}곡 보유
이 정보를 참고해서 사용자 취향에 맞는 추천을 해줘.`;
    }

    let userMessage: string;

    if (message) {
      // 자유 입력 모드
      userMessage = `사용자가 Moody에게 이렇게 말했어:\n"${message}"\n\n이 메시지를 분석해서 음악 추천 JSON을 만들어줘.${profileContext}`;
    } else if (answers) {
      // 퀴즈 모드
      userMessage = `사용자 퀴즈 답변:
- 오늘 하루 어땠어?: ${answers.day}
- 지금 뭐 하고 있어?: ${answers.activity}
- 어떤 에너지가 필요해?: ${answers.energy}
- 어떤 분위기가 끌려?: ${answers.vibe}
- 새로운 곡 vs 익숙한 곡?: ${answers.novelty}

이 답변을 분석해서 음악 추천 JSON을 만들어줘.${profileContext}`;
    } else {
      return NextResponse.json({ error: "answers 또는 message 필요" }, { status: 400 });
    }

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
      console.error("[moody-analyze] Gemini API error:", res.status);
      return NextResponse.json({ error: "AI 분석 실패" }, { status: 502 });
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // JSON 파싱 (마크다운 코드블록 제거)
    const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const result = JSON.parse(jsonStr);

    // 유효성 검증
    const validMoods = ["energetic", "calm", "happy", "sad", "romantic", "dreamy", "dark", "groovy", "epic", "nostalgic"];
    const validFeelings = ["joyful", "melancholy", "focused", "relaxed", "workout", "lonely", "confident", "sleepy", "angry", "adventurous"];

    if (!validMoods.includes(result.mood)) result.mood = "calm";
    if (!validFeelings.includes(result.feeling)) result.feeling = "relaxed";
    if (!Array.isArray(result.genres)) result.genres = [];
    result.genres = result.genres.slice(0, 3);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[moody-analyze] Error:", err);
    return NextResponse.json({ error: "분석 중 오류 발생" }, { status: 500 });
  }
}
