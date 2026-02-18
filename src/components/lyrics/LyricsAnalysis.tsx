"use client";

import { useState } from "react";
import { IoSparkles } from "react-icons/io5";

interface AnalysisResult {
  moods: string[];
  themes: string[];
  emotions: string[];
  comment: string;
}

interface LyricsAnalysisProps {
  lyrics: string | null;
  trackName?: string;
  artistName?: string;
}

const MOOD_COLORS: Record<string, string> = {
  "감성적": "bg-purple-500/20 text-purple-300",
  "에너제틱": "bg-orange-500/20 text-orange-300",
  "몽환적": "bg-indigo-500/20 text-indigo-300",
  "우울한": "bg-blue-500/20 text-blue-300",
  "희망적": "bg-yellow-500/20 text-yellow-300",
  "사랑": "bg-pink-500/20 text-pink-300",
  "그리움": "bg-cyan-500/20 text-cyan-300",
  "분노": "bg-red-500/20 text-red-300",
  "평화로운": "bg-green-500/20 text-green-300",
  "신나는": "bg-amber-500/20 text-amber-300",
  "어두운": "bg-slate-500/20 text-slate-300",
  "밝은": "bg-yellow-400/20 text-yellow-200",
  "서정적": "bg-teal-500/20 text-teal-300",
  "파워풀": "bg-red-600/20 text-red-300",
  "레트로": "bg-rose-500/20 text-rose-300",
};

const EMOTION_COLORS: Record<string, string> = {
  "행복": "bg-yellow-500/20 text-yellow-300",
  "슬픔": "bg-blue-500/20 text-blue-300",
  "설렘": "bg-pink-500/20 text-pink-300",
  "그리움": "bg-cyan-500/20 text-cyan-300",
  "분노": "bg-red-500/20 text-red-300",
  "평온": "bg-green-500/20 text-green-300",
  "불안": "bg-violet-500/20 text-violet-300",
  "희망": "bg-amber-500/20 text-amber-300",
  "쓸쓸함": "bg-slate-500/20 text-slate-300",
  "자신감": "bg-orange-500/20 text-orange-300",
  "감동": "bg-rose-500/20 text-rose-300",
  "허무": "bg-gray-500/20 text-gray-300",
};

function getBadgeColor(text: string, colorMap: Record<string, string>): string {
  return colorMap[text] || "bg-white/10 text-white/70";
}

export default function LyricsAnalysis({ lyrics, trackName, artistName }: LyricsAnalysisProps) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const analyze = async () => {
    if (!lyrics || loading) return;
    setLoading(true);
    setError(false);

    try {
      const res = await fetch("/api/lyrics-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lyrics, trackName, artistName }),
      });

      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setResult(data);
    } catch {
      setError(true);
    }
    setLoading(false);
  };

  if (!lyrics) return null;

  // 분석 전: 버튼 표시
  if (!result && !loading && !error) {
    return (
      <div className="w-full px-8 pb-6 pt-2">
        <button
          onClick={analyze}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-sm transition-all"
        >
          <IoSparkles className="text-accent" />
          Moody에게 이 가사 분석 맡기기
        </button>
      </div>
    );
  }

  // 로딩 중
  if (loading) {
    return (
      <div className="w-full px-8 pb-6 pt-2">
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-white/50">
          <div className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          Moody가 가사 분석 중...
        </div>
      </div>
    );
  }

  // 에러
  if (error) {
    return (
      <div className="w-full px-8 pb-6 pt-2">
        <button
          onClick={analyze}
          className="w-full text-center py-3 text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          분석에 실패했어요. 다시 시도하기
        </button>
      </div>
    );
  }

  // 결과 표시
  return (
    <div className="w-full px-8 pb-6 pt-2">
      <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
        {/* 헤더 */}
        <div className="flex items-center gap-2 text-sm font-medium text-white/80">
          <IoSparkles className="text-accent" />
          Moody의 가사 분석
        </div>

        {/* 무드 뱃지 */}
        {result!.moods.length > 0 && (
          <div>
            <p className="text-xs text-white/40 mb-1.5">무드</p>
            <div className="flex flex-wrap gap-1.5">
              {result!.moods.map((mood) => (
                <span
                  key={mood}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${getBadgeColor(mood, MOOD_COLORS)}`}
                >
                  {mood}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 감정 뱃지 */}
        {result!.emotions.length > 0 && (
          <div>
            <p className="text-xs text-white/40 mb-1.5">감정</p>
            <div className="flex flex-wrap gap-1.5">
              {result!.emotions.map((emotion) => (
                <span
                  key={emotion}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${getBadgeColor(emotion, EMOTION_COLORS)}`}
                >
                  {emotion}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 테마 태그 */}
        {result!.themes.length > 0 && (
          <div>
            <p className="text-xs text-white/40 mb-1.5">테마</p>
            <div className="flex flex-wrap gap-1.5">
              {result!.themes.map((theme) => (
                <span
                  key={theme}
                  className="px-2.5 py-1 rounded-full text-xs bg-white/5 text-white/60 border border-white/10"
                >
                  #{theme}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Moody 코멘트 */}
        {result!.comment && (
          <div className="pt-1 border-t border-white/5">
            <p className="text-sm text-white/70 leading-relaxed">
              &ldquo;{result!.comment}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
