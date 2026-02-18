import type { Mood } from "./recommend";
import { MOOD_LABELS } from "./autoMood";

/** 장르 키워드 → 무드 매핑 (substring 매칭용) */
const GENRE_KEYWORDS: [string, Mood][] = [
  // energetic
  ["edm", "energetic"],
  ["dance", "energetic"],
  ["electro", "energetic"],
  ["house", "energetic"],
  ["techno", "energetic"],
  ["trance", "energetic"],
  ["drum and bass", "energetic"],
  ["hardstyle", "energetic"],
  // happy
  ["pop", "happy"],
  ["k-pop", "happy"],
  ["j-pop", "happy"],
  ["bubblegum", "happy"],
  // calm
  ["acoustic", "calm"],
  ["ambient", "calm"],
  ["chill", "calm"],
  ["lo-fi", "calm"],
  ["lofi", "calm"],
  ["sleep", "calm"],
  ["meditation", "calm"],
  // sad
  ["indie", "sad"],
  ["sad", "sad"],
  ["blues", "sad"],
  ["emo", "sad"],
  // romantic
  ["r&b", "romantic"],
  ["rnb", "romantic"],
  ["soul", "romantic"],
  ["jazz", "romantic"],
  ["bossa", "romantic"],
  ["neo soul", "romantic"],
  // dreamy
  ["dream", "dreamy"],
  ["shoegaze", "dreamy"],
  ["psychedelic", "dreamy"],
  ["vapor", "dreamy"],
  ["ethereal", "dreamy"],
  // dark
  ["rock", "dark"],
  ["metal", "dark"],
  ["punk", "dark"],
  ["goth", "dark"],
  ["industrial", "dark"],
  ["grunge", "dark"],
  ["hardcore", "dark"],
  // groovy
  ["hip hop", "groovy"],
  ["hip-hop", "groovy"],
  ["rap", "groovy"],
  ["trap", "groovy"],
  ["funk", "groovy"],
  ["disco", "groovy"],
  ["reggae", "groovy"],
  ["reggaeton", "groovy"],
  ["latin", "groovy"],
  // epic
  ["classical", "epic"],
  ["soundtrack", "epic"],
  ["orchestra", "epic"],
  ["cinematic", "epic"],
  ["opera", "epic"],
  // nostalgic
  ["retro", "nostalgic"],
  ["synth", "nostalgic"],
  ["new wave", "nostalgic"],
  ["80s", "nostalgic"],
  ["90s", "nostalgic"],
  ["oldies", "nostalgic"],
  ["folk", "nostalgic"],
  ["country", "nostalgic"],
];

/** 장르 문자열 → 무드 매핑 */
function genreToMood(genre: string): Mood | null {
  const g = genre.toLowerCase();
  for (const [keyword, mood] of GENRE_KEYWORDS) {
    if (g.includes(keyword)) return mood;
  }
  return null;
}

/** 아티스트 장르 → moodDistribution 생성 */
export function buildMoodFromGenres(
  artists: { genres: string[] }[]
): { mood: string; label: string; count: number }[] {
  const counts = new Map<Mood, number>();

  for (const artist of artists) {
    const matched = new Set<Mood>();
    for (const genre of artist.genres) {
      const mood = genreToMood(genre);
      if (mood && !matched.has(mood)) {
        matched.add(mood);
        counts.set(mood, (counts.get(mood) ?? 0) + 1);
      }
    }
  }

  return [...counts.entries()]
    .map(([mood, count]) => ({
      mood,
      label: MOOD_LABELS[mood] ?? mood,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}
