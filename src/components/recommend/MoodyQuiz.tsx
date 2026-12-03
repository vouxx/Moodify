"use client";

import { useState } from "react";
import { QUIZ_QUESTIONS, quizToMoodFeeling, type QuizAnswer } from "@/lib/moodyQuiz";
import { readCache } from "@/lib/clientCache";
import type { ForYouCore } from "@/types/forYou";
import { MdArrowBack } from "react-icons/md";
import type { IconType } from "react-icons";
import {
  LuFlame, LuSmile, LuMeh, LuFrown, LuCloudRain,
  LuLaptop, LuDumbbell, LuSofa, LuNavigation, LuMoon,
  LuZap, LuMusic, LuLeaf,
  LuSun, LuCloudMoon, LuHeart, LuSnowflake,
  LuSearch, LuHouse, LuShuffle,
} from "react-icons/lu";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import type { Mood, Feeling } from "@/lib/recommend";

const QUIZ_ICONS: Record<string, Record<string, IconType>> = {
  day: { best: LuFlame, good: LuSmile, normal: LuMeh, bad: LuFrown, worst: LuCloudRain },
  activity: { work: LuLaptop, workout: LuDumbbell, chill: LuSofa, commute: LuNavigation, sleep: LuMoon },
  energy: { high: LuZap, medium: LuMusic, low: LuLeaf },
  vibe: { bright: LuSun, dark: LuCloudMoon, sweet: LuHeart, cool: LuSnowflake },
  novelty: { new: LuSearch, familiar: LuHouse, any: LuShuffle },
};

interface QuizResult {
  mood: Mood;
  feeling: Feeling;
  comment: string;
  genres: string[];
}

interface MoodyQuizProps {
  onComplete: (result: QuizResult) => void;
  loading: boolean;
}

export default function MoodyQuiz({ onComplete, loading }: MoodyQuizProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswer>>({});
  const [analyzing, setAnalyzing] = useState(false);

  const current = QUIZ_QUESTIONS[step];
  const isLast = step === QUIZ_QUESTIONS.length - 1;

  const handleSelect = async (value: string) => {
    const updated = { ...answers, [current.key]: value };
    setAnswers(updated);

    if (isLast) {
      setAnalyzing(true);

      try {
        // AI 분석 시도
        const fyCore = readCache<ForYouCore>("fy_core");
        const playlistContext = fyCore?.playlistProfile ?? null;
        const res = await fetch("/api/moody-analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: updated, playlistContext }),
        });

        if (res.ok) {
          const result = await res.json();
          setAnalyzing(false);
          onComplete(result);
          return;
        }
      } catch {
        // AI 실패 시 규칙 기반 폴백
      }

      // 폴백: 규칙 기반 매핑
      setAnalyzing(false);
      onComplete(quizToMoodFeeling(updated as QuizAnswer));
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const handleReset = () => {
    setStep(0);
    setAnswers({});
  };

  if (loading || analyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <MoodyAvatar size="lg" className="mb-4" />
        <p className="text-sm text-lightgray">Moody가 분석하는 중...</p>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* 진행 바 */}
      <div className="flex gap-1.5 mb-6">
        {QUIZ_QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all ${
              i < step
                ? "bg-pink"
                : i === step
                ? "bg-pink/50"
                : "bg-border"
            }`}
          />
        ))}
      </div>

      {/* 뒤로가기 */}
      {step > 0 && (
        <button
          onClick={handleBack}
          className="flex items-center gap-1 text-sm text-lightgray hover:text-white mb-4 transition-colors"
        >
          <MdArrowBack size={16} />
          이전
        </button>
      )}

      {/* 질문 */}
      <p className="text-lg sm:text-xl font-bold mb-6">{current.question}</p>

      {/* 선택지 */}
      <div className="grid gap-3">
        {current.options.map((opt) => {
          const selected = answers[current.key] === opt.value;
          const Icon = QUIZ_ICONS[current.key]?.[opt.value];
          return (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`flex items-center gap-3 px-5 py-4 rounded-xl text-left transition-all ${
                selected
                  ? "bg-accent/15 border border-accent/30 text-white"
                  : "bg-lineblack border border-transparent hover:bg-border hover:border-accent/10 text-lightgray hover:text-white"
              }`}
            >
              {Icon && <Icon size={20} className="shrink-0" />}
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* 단계 표시 */}
      <p className="text-xs text-lightgray/50 mt-4 text-center">
        {step + 1} / {QUIZ_QUESTIONS.length}
      </p>

      {/* 처음부터 */}
      {step > 0 && (
        <button
          onClick={handleReset}
          className="block mx-auto mt-3 text-xs text-lightgray/50 hover:text-lightgray transition-colors"
        >
          처음부터 다시
        </button>
      )}
    </div>
  );
}
