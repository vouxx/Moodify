import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getCache, setCache } from "@/lib/cache";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
const CACHE_TTL = 10 * 60 * 1000; // 10분
const MAX_LYRICS_LENGTH = 3000;

const SYSTEM_PROMPT = `너는 "Moody"라는 이름의 음악 분석 AI 캐릭터야.
주어진 가사를 분석해서 무드, 테마, 감정을 파악하고 Moody 캐릭터로서 코멘트해줘.

반드시 아래 JSON 형식으로만 응답해. 다른 텍스트 없이 JSON만 출력해:
{
  "moods": ["무드1", "무드2"],
  "themes": ["테마1", "테마2", "테마3"],
  "emotions": ["감정1", "감정2"],
  "comment": "Moody가 이 가사에 대해 하는 친근한 코멘트 (반말, 2~3문장)"
}

moods는 1~3개: 예) "감성적", "에너제틱", "몽환적", "우울한", "희망적", "사랑", "그리움", "분노", "평화로운", "신나는", "어두운", "밝은", "서정적", "파워풀", "레트로"
themes는 1~4개: 예) "사랑", "이별", "자유", "성장", "외로움", "파티", "여행", "꿈", "우정", "자아 탐색", "저항", "일상", "계절", "밤", "추억"
emotions는 1~3개: 예) "행복", "슬픔", "설렘", "그리움", "분노", "평온", "불안", "희망", "쓸쓸함", "자신감", "감동", "허무"
comment는 이 가사의 핵심을 짚으면서 공감하는 Moody 코멘트.`;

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
    const { lyrics, trackName, artistName } = body;

    if (!lyrics || typeof lyrics !== "string") {
      return NextResponse.json({ error: "lyrics 필요" }, { status: 400 });
    }

    // 캐시 확인 (trackName + artistName 기반)
    const cacheKey = `lyrics-analyze:${trackName}:${artistName}`;
    const cached = getCache<any>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // 가사 길이 제한
    const trimmedLyrics = lyrics.slice(0, MAX_LYRICS_LENGTH);

    const userMessage = `다음은 "${artistName}"의 "${trackName}" 가사야:\n\n${trimmedLyrics}\n\n이 가사를 분석해서 JSON으로 응답해줘.`;

    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: SYSTEM_PROMPT + "\n\n" + userMessage }] },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!res.ok) {
      console.error("[lyrics-analyze] Gemini API error:", res.status);
      return NextResponse.json({ error: "AI 분석 실패" }, { status: 502 });
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // JSON 파싱 (마크다운 코드블록 제거)
    const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const result = JSON.parse(jsonStr);

    // 유효성 검증
    if (!Array.isArray(result.moods)) result.moods = [];
    if (!Array.isArray(result.themes)) result.themes = [];
    if (!Array.isArray(result.emotions)) result.emotions = [];
    if (typeof result.comment !== "string") result.comment = "";

    result.moods = result.moods.slice(0, 3);
    result.themes = result.themes.slice(0, 4);
    result.emotions = result.emotions.slice(0, 3);

    // 캐시 저장
    setCache(cacheKey, result, CACHE_TTL);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[lyrics-analyze] Error:", err);
    return NextResponse.json({ error: "가사 분석 중 오류 발생" }, { status: 500 });
  }
}
