"use client";

import { useState } from "react";
import { QUIZ_QUESTIONS, quizToMoodFeeling, type QuizAnswer } from "@/lib/moodyQuiz";
import { MdArrowBack } from "react-icons/md";
import type { Mood, Feeling } from "@/lib/recommend";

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
        const res = await fetch("/api/moody-analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: updated }),
        });

        if (res.ok) {
          const result = await res.json();
          onComplete(result);
          return;
        }
      } catch {
        // AI 실패 시 규칙 기반 폴백
      }

      // 폴백: 규칙 기반 매핑
      onComplete(quizToMoodFeeling(updated as QuizAnswer));
      setAnalyzing(false);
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
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin mb-4" />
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
                ? "bg-purple-500"
                : i === step
                ? "bg-white"
                : "bg-[#3a3a3a]"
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
          return (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`flex items-center gap-3 px-5 py-4 rounded-xl text-left transition-all ${
                selected
                  ? "bg-purple-500/20 border border-purple-500/50 text-white"
                  : "bg-[#282828] border border-transparent hover:bg-[#333] hover:border-[#444] text-lightgray hover:text-white"
              }`}
            >
              <span className="text-xl">{opt.emoji}</span>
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
