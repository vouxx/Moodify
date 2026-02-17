import type { RecommendationParams } from "./spotify";
import type { WeatherCondition } from "./weather";

export type Mood = "energetic" | "calm" | "happy" | "sad" | "romantic";
export type Feeling = "joyful" | "melancholy" | "focused" | "relaxed" | "workout";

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

const MOOD_MAP: Record<Mood, MoodProfile> = {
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
};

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

export function buildRecommendationParams(options: {
  mood?: Mood;
  weather?: WeatherCondition;
  feeling?: Feeling;
}): RecommendationParams {
  const profiles: { genres: string[]; energy: number; valence: number; danceability?: number }[] = [];

  if (options.mood) profiles.push(MOOD_MAP[options.mood]);
  if (options.weather) profiles.push(WEATHER_MAP[options.weather]);
  if (options.feeling) profiles.push(FEELING_MAP[options.feeling]);

  if (profiles.length === 0) {
    return { seed_genres: ["pop"], limit: 20 };
  }

  // 장르 합산 (중복 제거, 최대 5개)
  const allGenres = Array.from(new Set(profiles.flatMap((p) => p.genres)));
  const seed_genres = allGenres.slice(0, 5);

  // audio features 평균
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const target_energy = avg(profiles.map((p) => p.energy));
  const target_valence = avg(profiles.map((p) => p.valence));

  const danceProfiles = profiles.filter((p) => p.danceability !== undefined);
  const target_danceability =
    danceProfiles.length > 0
      ? avg(danceProfiles.map((p) => p.danceability!))
      : undefined;

  return {
    seed_genres,
    target_energy: Math.round(target_energy * 100) / 100,
    target_valence: Math.round(target_valence * 100) / 100,
    target_danceability:
      target_danceability !== undefined
        ? Math.round(target_danceability * 100) / 100
        : undefined,
    limit: 20,
  };
}
