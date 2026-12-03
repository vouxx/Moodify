import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/getAuthToken";
import { checkRateLimit } from "@/lib/rateLimit";
import { clampString, clampStringArray, isPlainObject } from "@/lib/validate";

const RATE_LIMIT = 20; // 유저당 분당 호출 수
const RATE_WINDOW_MS = 60 * 1000;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_ANSWER_LENGTH = 200;
const VALID_MOODS = ["energetic", "calm", "happy", "sad", "romantic", "dreamy", "dark", "groovy", "epic", "nostalgic"];
const VALID_FEELINGS = ["joyful", "melancholy", "focused", "relaxed", "workout", "lonely", "confident", "sleepy", "angry", "adventurous"];
const VALID_SITUATIONS = ["studying", "driving", "cooking", "dating", "party", "morning", "latenight", "cafe", "travel", "gaming"];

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
  const auth = await getAuthToken();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
  }

  const limit = checkRateLimit(`moody-analyze:${auth.spotifyId}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "요청이 너무 많아. 잠시 후 다시 시도해줘." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    if (!isPlainObject(body)) {
      return NextResponse.json({ error: "answers 또는 message 필요" }, { status: 400 });
    }

    // 프롬프트에 들어가는 모든 값은 문자열로 강제하고 길이를 제한한다 (비용·프롬프트 주입 완화)
    const message = clampString(body.message, MAX_MESSAGE_LENGTH).trim();
    const rawAnswers = isPlainObject(body.answers) ? body.answers : null;
    const answers = rawAnswers
      ? {
          day: clampString(rawAnswers.day, MAX_ANSWER_LENGTH),
          activity: clampString(rawAnswers.activity, MAX_ANSWER_LENGTH),
          energy: clampString(rawAnswers.energy, MAX_ANSWER_LENGTH),
          vibe: clampString(rawAnswers.vibe, MAX_ANSWER_LENGTH),
          novelty: clampString(rawAnswers.novelty, MAX_ANSWER_LENGTH),
        }
      : null;

    // 플레이리스트 프로필이 있으면 컨텍스트에 추가
    let profileContext = "";
    const playlistContext = isPlainObject(body.playlistContext) ? body.playlistContext : null;
    const topGenres = clampStringArray(playlistContext?.topGenres, 10, 50);
    if (topGenres.length > 0) {
      const topArtistNames = clampStringArray(playlistContext?.topArtistNames, 5, 100);
      const totalTracks =
        typeof playlistContext?.totalTracks === "number" && Number.isFinite(playlistContext.totalTracks)
          ? Math.max(0, Math.floor(playlistContext.totalTracks))
          : 0;
      profileContext = `\n\n사용자의 플레이리스트 프로필:
- 주요 장르: ${topGenres.join(", ")}
- 자주 듣는 아티스트: ${topArtistNames.join(", ")}
- 총 ${totalTracks}곡 보유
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
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      parsed = null;
    }
    if (!isPlainObject(parsed)) {
      console.error("[moody-analyze] Gemini 응답이 JSON 객체가 아님");
      return NextResponse.json({ error: "AI 분석 실패" }, { status: 502 });
    }

    // 유효성 검증 — 모델 출력은 신뢰하지 않고 기대하는 필드만 골라서 반환
    const result: { mood: string; feeling: string; situation?: string; genres: string[]; comment: string } = {
      mood: VALID_MOODS.includes(parsed.mood as string) ? (parsed.mood as string) : "calm",
      feeling: VALID_FEELINGS.includes(parsed.feeling as string) ? (parsed.feeling as string) : "relaxed",
      genres: clampStringArray(parsed.genres, 3, 40),
      comment: clampString(parsed.comment, 300),
    };
    if (VALID_SITUATIONS.includes(parsed.situation as string)) {
      result.situation = parsed.situation as string;
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[moody-analyze] Error:", err);
    return NextResponse.json({ error: "분석 중 오류 발생" }, { status: 500 });
  }
}
