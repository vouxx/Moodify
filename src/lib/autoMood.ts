import type { Mood, Feeling } from "./recommend";
import type { WeatherCondition } from "./weather";

export interface AutoMoodContext {
  hour: number;
  weather?: WeatherCondition;
  recentGenres?: string[];
}

export interface AutoMoodResult {
  mood: Mood;
  feeling: Feeling;
  reason: string;
}

// 시간대별 기본 무드
function getTimeBasedMood(hour: number): { mood: Mood; feeling: Feeling } {
  if (hour >= 5 && hour < 8) return { mood: "calm", feeling: "relaxed" };
  if (hour >= 8 && hour < 12) return { mood: "energetic", feeling: "joyful" };
  if (hour >= 12 && hour < 17) return { mood: "happy", feeling: "focused" };
  if (hour >= 17 && hour < 21) return { mood: "romantic", feeling: "relaxed" };
  // 21~5: 밤
  return { mood: "calm", feeling: "melancholy" };
}

function getTimePeriodName(hour: number): string {
  if (hour >= 5 && hour < 8) return "이른 아침";
  if (hour >= 8 && hour < 12) return "아침";
  if (hour >= 12 && hour < 17) return "오후";
  if (hour >= 17 && hour < 21) return "저녁";
  return "밤";
}

// 날씨별 무드 보정
function adjustForWeather(
  base: { mood: Mood; feeling: Feeling },
  weather?: WeatherCondition
): { mood: Mood; feeling: Feeling } {
  if (!weather) return base;

  switch (weather) {
    case "rain":
    case "drizzle":
      return { mood: "calm", feeling: base.feeling === "joyful" ? "relaxed" : base.feeling };
    case "thunderstorm":
      return { mood: "energetic", feeling: "focused" };
    case "snow":
      return { mood: "romantic", feeling: "relaxed" };
    case "clear":
      return { mood: base.mood === "sad" ? "happy" : base.mood, feeling: base.feeling };
    case "mist":
      return { mood: "calm", feeling: base.feeling };
    default:
      return base;
  }
}

function getWeatherDescription(weather?: WeatherCondition): string {
  if (!weather) return "";
  const map: Record<string, string> = {
    clear: "맑은 날씨",
    clouds: "흐린 날씨",
    rain: "비 오는 날",
    drizzle: "이슬비",
    thunderstorm: "천둥번개",
    snow: "눈 오는 날",
    mist: "안개 낀 날",
  };
  return map[weather] || weather;
}

// 최근 장르에 기반한 보정
function adjustForRecentGenres(
  base: { mood: Mood; feeling: Feeling },
  genres?: string[]
): { mood: Mood; feeling: Feeling } {
  if (!genres || genres.length === 0) return base;

  const genreStr = genres.join(" ").toLowerCase();

  if (genreStr.includes("workout") || genreStr.includes("edm") || genreStr.includes("hip-hop")) {
    return { ...base, feeling: "workout" };
  }
  if (genreStr.includes("study") || genreStr.includes("classical") || genreStr.includes("ambient")) {
    return { ...base, feeling: "focused" };
  }

  return base;
}

export const MOOD_LABELS: Record<Mood, string> = {
  energetic: "신나는",
  calm: "차분한",
  happy: "밝은",
  sad: "슬픈",
  romantic: "로맨틱",
  dreamy: "몽환적",
  dark: "다크",
  groovy: "그루비",
  epic: "웅장한",
  nostalgic: "레트로",
};

export const FEELING_LABELS: Record<Feeling, string> = {
  joyful: "행복한",
  melancholy: "우울한",
  focused: "집중하는",
  relaxed: "릴랙스",
  workout: "운동하는",
  lonely: "외로운",
  confident: "자신감 넘치는",
  sleepy: "졸린",
  angry: "화난",
  adventurous: "설레는",
};

export function detectAutoMood(ctx: AutoMoodContext): AutoMoodResult {
  let base = getTimeBasedMood(ctx.hour);
  base = adjustForWeather(base, ctx.weather);
  base = adjustForRecentGenres(base, ctx.recentGenres);

  const timeName = getTimePeriodName(ctx.hour);
  const weatherDesc = getWeatherDescription(ctx.weather);
  const parts = [timeName];
  if (weatherDesc) parts.push(weatherDesc);

  const reason = `${parts.join(", ")} — ${MOOD_LABELS[base.mood]} & ${FEELING_LABELS[base.feeling]} 무드로 골라봤어`;

  return { ...base, reason };
}
