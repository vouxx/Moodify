"use client";

import type { BlendResult } from "@/types/blend";

interface BlendComparisonProps {
  result: BlendResult;
  nameA: string;
  nameB: string;
}

function getCompatibilityLabel(score: number): { label: string; color: string; comment: string } {
  if (score >= 80) return { label: "소울메이트", color: "text-pink", comment: "음악 취향이 거의 같아! 같이 듣기 고고~" };
  if (score >= 60) return { label: "음악 친구", color: "text-green-400", comment: "비슷한 면이 많네! 서로 추천해줘봐" };
  if (score >= 40) return { label: "다양한 조합", color: "text-yellow-400", comment: "다르지만 그래서 재밌어! 새로운 발견이 있을 거야" };
  if (score >= 20) return { label: "정반대 매력", color: "text-orange-400", comment: "완전 다른 스타일이네! 서로의 플레이리스트 탐험해봐" };
  return { label: "미지의 영역", color: "text-red-400", comment: "완전 새로운 세계를 열어줄 수 있는 사이!" };
}

export default function BlendComparison({ result, nameA, nameB }: BlendComparisonProps) {
  const { label, color, comment } = getCompatibilityLabel(result.compatibility);

  return (
    <div className="space-y-6">
      {/* 호환성 점수 */}
      <div className="text-center">
        <div className="relative w-32 h-32 mx-auto mb-3">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/10" />
            <circle
              cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6"
              className={color}
              strokeDasharray={`${result.compatibility * 2.64} 264`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-bold ${color}`}>{result.compatibility}</span>
          </div>
        </div>
        <p className={`text-lg font-semibold ${color}`}>{label}</p>
        <p className="text-sm text-white/50 mt-1">{comment}</p>
      </div>

      {/* 공통 장르 */}
      {result.commonGenres.length > 0 && (
        <div>
          <p className="text-xs text-white/40 mb-2">공통 장르</p>
          <div className="flex flex-wrap gap-1.5">
            {result.commonGenres.map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full text-xs bg-accent/20 text-accent">
                {g}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 고유 장르 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-white/40 mb-2">{nameA}만의 장르</p>
          <div className="flex flex-wrap gap-1.5">
            {result.uniqueGenresA.slice(0, 5).map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full text-xs bg-blue-500/15 text-blue-300">
                {g}
              </span>
            ))}
            {result.uniqueGenresA.length === 0 && (
              <span className="text-xs text-white/20">없음</span>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs text-white/40 mb-2">{nameB}만의 장르</p>
          <div className="flex flex-wrap gap-1.5">
            {result.uniqueGenresB.slice(0, 5).map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full text-xs bg-purple-500/15 text-purple-300">
                {g}
              </span>
            ))}
            {result.uniqueGenresB.length === 0 && (
              <span className="text-xs text-white/20">없음</span>
            )}
          </div>
        </div>
      </div>

      {/* 공통 아티스트 수 */}
      {result.commonArtistIds.length > 0 && (
        <div className="text-center text-sm text-white/50">
          공통으로 좋아하는 아티스트 {result.commonArtistIds.length}명
        </div>
      )}
    </div>
  );
}
