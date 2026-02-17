import type { Mood, Feeling } from "./recommend";

export interface QuizAnswer {
  day: "best" | "good" | "normal" | "bad" | "worst";
  activity: "work" | "workout" | "chill" | "commute" | "sleep";
  energy: "high" | "medium" | "low";
  vibe: "bright" | "dark" | "sweet" | "cool";
  novelty: "new" | "familiar" | "any";
}

export interface QuizQuestion {
  key: keyof QuizAnswer;
  question: string;
  options: { value: string; label: string; emoji: string }[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    key: "day",
    question: "오늘 하루 어땠어?",
    options: [
      { value: "best", label: "최고였어", emoji: "🔥" },
      { value: "good", label: "좋았어", emoji: "😊" },
      { value: "normal", label: "그냥 그래", emoji: "😐" },
      { value: "bad", label: "별로야", emoji: "😞" },
      { value: "worst", label: "최악이야", emoji: "😢" },
    ],
  },
  {
    key: "activity",
    question: "지금 뭐 하고 있어?",
    options: [
      { value: "work", label: "일·공부", emoji: "💻" },
      { value: "workout", label: "운동", emoji: "💪" },
      { value: "chill", label: "쉬는 중", emoji: "🛋️" },
      { value: "commute", label: "이동 중", emoji: "🚶" },
      { value: "sleep", label: "잠들기 전", emoji: "🌙" },
    ],
  },
  {
    key: "energy",
    question: "어떤 에너지가 필요해?",
    options: [
      { value: "high", label: "빵빵하게", emoji: "⚡" },
      { value: "medium", label: "적당히", emoji: "🎵" },
      { value: "low", label: "잔잔하게", emoji: "🍃" },
    ],
  },
  {
    key: "vibe",
    question: "어떤 분위기가 끌려?",
    options: [
      { value: "bright", label: "밝고 경쾌", emoji: "☀️" },
      { value: "dark", label: "어둡고 묵직", emoji: "🌑" },
      { value: "sweet", label: "달콤한", emoji: "🍯" },
      { value: "cool", label: "쿨하고 세련된", emoji: "🧊" },
    ],
  },
  {
    key: "novelty",
    question: "새로운 곡 vs 익숙한 곡?",
    options: [
      { value: "new", label: "새로운 발견", emoji: "🔍" },
      { value: "familiar", label: "익숙한 느낌", emoji: "🏠" },
      { value: "any", label: "상관없어", emoji: "🎲" },
    ],
  },
];

// 퀴즈 답변 → Mood/Feeling 매핑
export function quizToMoodFeeling(answers: QuizAnswer): {
  mood: Mood;
  feeling: Feeling;
  comment: string;
  genres: string[];
} {
  let mood: Mood = "happy";
  let feeling: Feeling = "relaxed";
  const genres: string[] = [];

  // 1. day → 기본 valence
  switch (answers.day) {
    case "best":
      mood = "energetic";
      feeling = "joyful";
      break;
    case "good":
      mood = "happy";
      feeling = "joyful";
      break;
    case "normal":
      mood = "calm";
      feeling = "relaxed";
      break;
    case "bad":
      mood = "sad";
      feeling = "melancholy";
      break;
    case "worst":
      mood = "sad";
      feeling = "lonely";
      break;
  }

  // 2. activity → 보정
  switch (answers.activity) {
    case "work":
      feeling = "focused";
      genres.push("study", "ambient", "classical");
      break;
    case "workout":
      mood = "energetic";
      feeling = "workout";
      genres.push("workout", "edm", "hip-hop");
      break;
    case "chill":
      if (mood !== "sad") mood = "calm";
      genres.push("chill", "lo-fi", "acoustic");
      break;
    case "commute":
      feeling = "adventurous";
      genres.push("pop", "indie", "alternative");
      break;
    case "sleep":
      mood = "dreamy";
      feeling = "sleepy";
      genres.push("ambient", "sleep", "piano");
      break;
  }

  // 3. energy → 에너지 보정
  switch (answers.energy) {
    case "high":
      if (mood === "calm" || mood === "sad") mood = "energetic";
      genres.push("dance", "electronic");
      break;
    case "low":
      if (mood === "energetic" || mood === "happy") mood = "calm";
      genres.push("acoustic", "ambient");
      break;
  }

  // 4. vibe → 무드 보정
  switch (answers.vibe) {
    case "bright":
      mood = mood === "sad" ? "calm" : "happy";
      genres.push("pop", "indie-pop");
      break;
    case "dark":
      mood = "dark";
      if (feeling === "joyful") feeling = "confident";
      genres.push("darkwave", "trip-hop", "post-rock");
      break;
    case "sweet":
      mood = "romantic";
      genres.push("r-n-b", "soul", "jazz");
      break;
    case "cool":
      if (mood === "energetic") mood = "groovy";
      if (mood === "calm") mood = "nostalgic";
      genres.push("electronic", "synth-pop", "indie");
      break;
  }

  // 5. novelty → 장르 다양성 (검색 쿼리에 반영)
  if (answers.novelty === "new") {
    genres.push("experimental", "world-music");
  }

  // Moody 코멘트 생성
  const comment = generateComment(answers);

  return { mood, feeling, comment, genres: [...new Set(genres)].slice(0, 3) };
}

function generateComment(answers: QuizAnswer): string {
  const dayComments: Record<string, string> = {
    best: "오늘 최고의 하루였구나!",
    good: "좋은 하루 보냈네!",
    normal: "평범한 하루도 괜찮아.",
    bad: "힘든 하루였구나...",
    worst: "많이 지쳤겠다...",
  };

  const activityComments: Record<string, string> = {
    work: "집중할 수 있는",
    workout: "몸을 불태울",
    chill: "편하게 들을",
    commute: "이동하면서 들을",
    sleep: "잠들기 좋은",
  };

  const vibeComments: Record<string, string> = {
    bright: "밝고 경쾌한",
    dark: "묵직하고 깊은",
    sweet: "달콤한",
    cool: "세련된",
  };

  return `${dayComments[answers.day]} ${activityComments[answers.activity]} ${vibeComments[answers.vibe]} 음악으로 골라봤어`;
}
