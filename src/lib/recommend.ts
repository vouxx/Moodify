import type { RecommendationParams } from "./spotify";
import type { WeatherCondition } from "./weather";

export type Mood = "energetic" | "calm" | "happy" | "sad" | "romantic" | "dreamy" | "dark" | "groovy" | "epic" | "nostalgic";
export type Feeling = "joyful" | "melancholy" | "focused" | "relaxed" | "workout" | "lonely" | "confident" | "sleepy" | "angry" | "adventurous";
export type Situation = "studying" | "driving" | "cooking" | "dating" | "party" | "morning" | "latenight" | "cafe" | "travel" | "gaming";
export type Genre = "pop" | "rock" | "hip-hop" | "r-n-b" | "jazz" | "classical" | "electronic" | "indie" | "metal" | "folk" | "acoustic" | "k-pop" | "lo-fi";
export type Region = "korea" | "us-uk" | "japan" | "latin" | "france" | "africa";
export type Decade = "2020s" | "2010s" | "2000s" | "90s" | "80s" | "70s" | "older";
export type Tempo = "slow" | "medium" | "fast" | "very-fast";

interface MoodProfile {
  label: string;
  genres: string[];
  energy: number;
  valence: number;
  danceability: number;
}

interface WeatherProfile {
  label: string;
  genres: string[];
  energy: number;
  valence: number;
}

interface FeelingProfile {
  label: string;
  genres: string[];
  energy: number;
  valence: number;
  danceability: number;
}

export const MOOD_MAP: Record<Mood, MoodProfile> = {
  energetic: {
    label: "신나는",
    genres: ["pop", "dance", "edm"],
    energy: 0.8,
    valence: 0.7,
    danceability: 0.8,
  },
  calm: {
    label: "차분한",
    genres: ["acoustic", "ambient", "chill"],
    energy: 0.2,
    valence: 0.4,
    danceability: 0.3,
  },
  happy: {
    label: "밝은",
    genres: ["pop", "happy", "indie-pop"],
    energy: 0.7,
    valence: 0.9,
    danceability: 0.7,
  },
  sad: {
    label: "슬픈",
    genres: ["indie", "sad", "blues"],
    energy: 0.2,
    valence: 0.1,
    danceability: 0.2,
  },
  romantic: {
    label: "로맨틱",
    genres: ["r-n-b", "soul", "jazz"],
    energy: 0.4,
    valence: 0.6,
    danceability: 0.5,
  },
  dreamy: {
    label: "몽환적",
    genres: ["dream-pop", "shoegaze", "ambient"],
    energy: 0.3,
    valence: 0.5,
    danceability: 0.3,
  },
  dark: {
    label: "다크",
    genres: ["darkwave", "industrial", "post-punk"],
    energy: 0.6,
    valence: 0.2,
    danceability: 0.4,
  },
  groovy: {
    label: "그루비",
    genres: ["funk", "disco", "groove"],
    energy: 0.7,
    valence: 0.8,
    danceability: 0.9,
  },
  epic: {
    label: "웅장한",
    genres: ["soundtrack", "classical", "post-rock"],
    energy: 0.7,
    valence: 0.5,
    danceability: 0.2,
  },
  nostalgic: {
    label: "레트로",
    genres: ["synth-pop", "new-wave", "80s"],
    energy: 0.5,
    valence: 0.6,
    danceability: 0.6,
  },
};

const WEATHER_MAP: Record<WeatherCondition, WeatherProfile> = {
  clear: {
    label: "맑음",
    genres: ["pop", "happy", "summer"],
    energy: 0.7,
    valence: 0.8,
  },
  clouds: {
    label: "흐림",
    genres: ["indie", "alternative", "folk"],
    energy: 0.4,
    valence: 0.4,
  },
  rain: {
    label: "비",
    genres: ["acoustic", "piano", "chill"],
    energy: 0.3,
    valence: 0.3,
  },
  drizzle: {
    label: "이슬비",
    genres: ["ambient", "acoustic", "jazz"],
    energy: 0.3,
    valence: 0.4,
  },
  thunderstorm: {
    label: "천둥번개",
    genres: ["rock", "metal", "industrial"],
    energy: 0.9,
    valence: 0.3,
  },
  snow: {
    label: "눈",
    genres: ["classical", "ambient", "piano"],
    energy: 0.2,
    valence: 0.5,
  },
  mist: {
    label: "안개",
    genres: ["ambient", "chill", "trip-hop"],
    energy: 0.2,
    valence: 0.3,
  },
};

const FEELING_MAP: Record<Feeling, FeelingProfile> = {
  joyful: {
    label: "행복",
    genres: ["pop", "dance", "disco"],
    energy: 0.8,
    valence: 0.9,
    danceability: 0.8,
  },
  melancholy: {
    label: "우울",
    genres: ["indie", "sad", "singer-songwriter"],
    energy: 0.2,
    valence: 0.1,
    danceability: 0.2,
  },
  focused: {
    label: "집중",
    genres: ["study", "ambient", "classical"],
    energy: 0.3,
    valence: 0.4,
    danceability: 0.2,
  },
  relaxed: {
    label: "릴랙스",
    genres: ["chill", "ambient", "acoustic"],
    energy: 0.2,
    valence: 0.5,
    danceability: 0.3,
  },
  workout: {
    label: "운동",
    genres: ["edm", "hip-hop", "work-out"],
    energy: 0.9,
    valence: 0.7,
    danceability: 0.9,
  },
  lonely: {
    label: "외로운",
    genres: ["indie", "acoustic", "singer-songwriter"],
    energy: 0.2,
    valence: 0.2,
    danceability: 0.2,
  },
  confident: {
    label: "자신감",
    genres: ["hip-hop", "trap", "rap"],
    energy: 0.8,
    valence: 0.7,
    danceability: 0.7,
  },
  sleepy: {
    label: "졸린",
    genres: ["sleep", "ambient", "piano"],
    energy: 0.1,
    valence: 0.3,
    danceability: 0.1,
  },
  angry: {
    label: "화난",
    genres: ["metal", "punk", "hardcore"],
    energy: 0.9,
    valence: 0.2,
    danceability: 0.5,
  },
  adventurous: {
    label: "설렘",
    genres: ["world-music", "latin", "afrobeat"],
    energy: 0.6,
    valence: 0.7,
    danceability: 0.7,
  },
};

interface SituationProfile {
  label: string;
  genres: string[];
  energy: number;
  valence: number;
  danceability: number;
}

const SITUATION_MAP: Record<Situation, SituationProfile> = {
  studying: {
    label: "공부·작업",
    genres: ["study", "ambient", "lo-fi"],
    energy: 0.3,
    valence: 0.4,
    danceability: 0.2,
  },
  driving: {
    label: "드라이브",
    genres: ["pop", "rock", "indie"],
    energy: 0.7,
    valence: 0.7,
    danceability: 0.6,
  },
  cooking: {
    label: "요리",
    genres: ["jazz", "bossa-nova", "soul"],
    energy: 0.5,
    valence: 0.7,
    danceability: 0.6,
  },
  dating: {
    label: "데이트",
    genres: ["r-n-b", "soul", "jazz"],
    energy: 0.4,
    valence: 0.7,
    danceability: 0.5,
  },
  party: {
    label: "파티",
    genres: ["dance", "edm", "hip-hop"],
    energy: 0.9,
    valence: 0.8,
    danceability: 0.9,
  },
  morning: {
    label: "아침",
    genres: ["acoustic", "folk", "indie-pop"],
    energy: 0.4,
    valence: 0.7,
    danceability: 0.4,
  },
  latenight: {
    label: "심야",
    genres: ["chill", "trip-hop", "ambient"],
    energy: 0.2,
    valence: 0.3,
    danceability: 0.3,
  },
  cafe: {
    label: "카페",
    genres: ["jazz", "acoustic", "indie"],
    energy: 0.4,
    valence: 0.6,
    danceability: 0.4,
  },
  travel: {
    label: "여행",
    genres: ["world-music", "latin", "reggae"],
    energy: 0.6,
    valence: 0.8,
    danceability: 0.7,
  },
  gaming: {
    label: "게임",
    genres: ["electronic", "dubstep", "drum-and-bass"],
    energy: 0.8,
    valence: 0.5,
    danceability: 0.6,
  },
};

const GENRE_MAP: Record<Genre, { label: string; genres: string[] }> = {
  pop: { label: "팝", genres: ["pop"] },
  rock: { label: "록", genres: ["rock"] },
  "hip-hop": { label: "힙합", genres: ["hip-hop"] },
  "r-n-b": { label: "R&B", genres: ["r-n-b"] },
  jazz: { label: "재즈", genres: ["jazz"] },
  classical: { label: "클래식", genres: ["classical"] },
  electronic: { label: "일렉트로닉", genres: ["electronic"] },
  indie: { label: "인디", genres: ["indie"] },
  metal: { label: "메탈", genres: ["metal"] },
  folk: { label: "포크", genres: ["folk"] },
  acoustic: { label: "어쿠스틱", genres: ["acoustic"] },
  "k-pop": { label: "K-Pop", genres: ["k-pop"] },
  "lo-fi": { label: "Lo-fi", genres: ["lo-fi"] },
};

const REGION_MAP: Record<Region, { label: string; genres: string[] }> = {
  korea: { label: "한국", genres: ["k-pop", "k-indie", "k-rap"] },
  "us-uk": { label: "미국/영국", genres: ["pop", "rock", "hip-hop"] },
  japan: { label: "일본", genres: ["j-pop", "j-rock", "anime"] },
  latin: { label: "중남미", genres: ["latin", "reggaeton", "salsa"] },
  france: { label: "프랑스", genres: ["french-pop", "chanson"] },
  africa: { label: "아프리카", genres: ["afrobeat", "afro-pop"] },
};

const DECADE_MAP: Record<Decade, { label: string; yearRange: string }> = {
  "2020s": { label: "2020년대", yearRange: "2020-2029" },
  "2010s": { label: "2010년대", yearRange: "2010-2019" },
  "2000s": { label: "2000년대", yearRange: "2000-2009" },
  "90s": { label: "90년대", yearRange: "1990-1999" },
  "80s": { label: "80년대", yearRange: "1980-1989" },
  "70s": { label: "70년대", yearRange: "1970-1979" },
  older: { label: "그 이전", yearRange: "1900-1969" },
};

const TEMPO_MAP: Record<Tempo, { label: string; tempo: number }> = {
  slow: { label: "느린", tempo: 75 },
  medium: { label: "보통", tempo: 105 },
  fast: { label: "빠른", tempo: 135 },
  "very-fast": { label: "아주 빠른", tempo: 170 },
};

export function getGenreOptions() {
  return Object.entries(GENRE_MAP).map(([key, val]) => ({
    id: key as Genre,
    label: val.label,
  }));
}

export function getRegionOptions() {
  return Object.entries(REGION_MAP).map(([key, val]) => ({
    id: key as Region,
    label: val.label,
  }));
}

export function getDecadeOptions() {
  return Object.entries(DECADE_MAP).map(([key, val]) => ({
    id: key as Decade,
    label: val.label,
  }));
}

export function getTempoOptions() {
  return Object.entries(TEMPO_MAP).map(([key, val]) => ({
    id: key as Tempo,
    label: val.label,
  }));
}

export function getSituationOptions() {
  return Object.entries(SITUATION_MAP).map(([key, val]) => ({
    id: key as Situation,
    label: val.label,
  }));
}

export function getMoodOptions() {
  return Object.entries(MOOD_MAP).map(([key, val]) => ({
    id: key as Mood,
    label: val.label,
  }));
}

export function getWeatherLabel(condition: WeatherCondition): string {
  return WEATHER_MAP[condition]?.label ?? condition;
}

export function getFeelingOptions() {
  return Object.entries(FEELING_MAP).map(([key, val]) => ({
    id: key as Feeling,
    label: val.label,
  }));
}

// 분위기/기분 → 검색 키워드 매핑
const MOOD_KEYWORDS: Record<string, string> = {
  energetic: "신나는", calm: "잔잔한", happy: "밝은", sad: "슬픈",
  romantic: "로맨틱", dreamy: "dreamy", dark: "dark", groovy: "groove",
  epic: "epic cinematic", nostalgic: "레트로",
};

const FEELING_KEYWORDS: Record<string, string> = {
  joyful: "happy", melancholy: "sad", focused: "focus", relaxed: "chill",
  workout: "workout hype", lonely: "lonely", confident: "confident hype",
  sleepy: "sleep calm", angry: "aggressive", adventurous: "adventure",
};

const SITUATION_KEYWORDS: Record<string, string> = {
  studying: "study focus", driving: "drive", cooking: "cooking jazz",
  dating: "romantic", party: "party hype", morning: "morning fresh",
  latenight: "late night", cafe: "cafe", travel: "travel", gaming: "gaming hype",
};

/** 추천 옵션별 허용 값 목록 — API 라우트에서 쿼리 파라미터 검증에 사용 */
export const RECOMMENDATION_OPTION_VALUES = {
  mood: Object.keys(MOOD_MAP) as Mood[],
  weather: Object.keys(WEATHER_MAP) as WeatherCondition[],
  feeling: Object.keys(FEELING_MAP) as Feeling[],
  situation: Object.keys(SITUATION_MAP) as Situation[],
  genre: Object.keys(GENRE_MAP) as Genre[],
  region: Object.keys(REGION_MAP) as Region[],
  decade: Object.keys(DECADE_MAP) as Decade[],
  tempo: Object.keys(TEMPO_MAP) as Tempo[],
};

export function buildRecommendationParams(options: {
  mood?: Mood;
  weather?: WeatherCondition;
  feeling?: Feeling;
  situation?: Situation;
  genre?: Genre;
  region?: Region;
  decade?: Decade;
  tempo?: Tempo;
}): RecommendationParams {
  const profiles: { genres: string[]; energy: number; valence: number; danceability?: number }[] = [];

  if (options.mood) profiles.push(MOOD_MAP[options.mood]);
  if (options.weather) profiles.push(WEATHER_MAP[options.weather]);
  if (options.feeling) profiles.push(FEELING_MAP[options.feeling]);
  if (options.situation) profiles.push(SITUATION_MAP[options.situation]);

  // 유저가 직접 선택한 장르 (genre/region)
  const explicitGenres: string[] = [];
  if (options.genre) explicitGenres.push(...GENRE_MAP[options.genre].genres);
  if (options.region) explicitGenres.push(...REGION_MAP[options.region].genres);

  // 분위기/기분/상황 → 검색 키워드 조합
  const moodParts: string[] = [];
  if (options.mood) moodParts.push(MOOD_KEYWORDS[options.mood] ?? "");
  if (options.feeling) moodParts.push(FEELING_KEYWORDS[options.feeling] ?? "");
  if (options.situation) moodParts.push(SITUATION_KEYWORDS[options.situation] ?? "");
  const mood_keyword = moodParts.filter(Boolean).slice(0, 2).join(" ") || undefined;

  // 프로필에서 파생된 장르 (분위기/기분에서 온 것)
  const profileGenres = Array.from(new Set(profiles.flatMap((p) => p.genres)));

  // seed_genres: 직접 선택 장르 우선, 없으면 프로필 장르
  const allGenres = explicitGenres.length > 0
    ? Array.from(new Set([...explicitGenres, ...profileGenres]))
    : profileGenres;
  const seed_genres = allGenres.length > 0 ? allGenres.slice(0, 5) : ["pop"];

  // audio features 평균
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const target_energy = profiles.length > 0 ? avg(profiles.map((p) => p.energy)) : undefined;
  const target_valence = profiles.length > 0 ? avg(profiles.map((p) => p.valence)) : undefined;

  const danceProfiles = profiles.filter((p) => p.danceability !== undefined);
  const target_danceability =
    danceProfiles.length > 0
      ? avg(danceProfiles.map((p) => p.danceability!))
      : undefined;

  const year_range = options.decade ? DECADE_MAP[options.decade].yearRange : undefined;
  const target_tempo = options.tempo ? TEMPO_MAP[options.tempo].tempo : undefined;

  return {
    seed_genres,
    explicit_genres: explicitGenres.length > 0 ? explicitGenres : undefined,
    mood_keyword,
    target_energy: target_energy !== undefined ? Math.round(target_energy * 100) / 100 : undefined,
    target_valence: target_valence !== undefined ? Math.round(target_valence * 100) / 100 : undefined,
    target_danceability:
      target_danceability !== undefined
        ? Math.round(target_danceability * 100) / 100
        : undefined,
    target_tempo,
    year_range,
    limit: 20,
  };
}
