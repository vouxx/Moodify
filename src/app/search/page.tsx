"use client";

import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSearch, addSearchHistory, getSearchHistory, clearSearchHistory } from "@/lib/useSearch";
import SearchResults from "@/components/search/SearchResults";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import { IoSearch, IoClose, IoTimeOutline } from "react-icons/io5";
import type { IconType } from "react-icons";
import {
  LuZap, LuLeaf, LuSun, LuCloudRain, LuHeart, LuMoon, LuCloudMoon,
  LuMusic, LuFilm, LuDisc3,
  LuMic, LuGuitar, LuHeadphones, LuActivity, LuStar, LuRadio,
  LuLaptop, LuCar, LuCookingPot, LuPartyPopper, LuSunrise,
  LuMoonStar, LuCoffee, LuPlane, LuDumbbell,
} from "react-icons/lu";

const MOODS: { label: string; icon: IconType; query: string }[] = [
  { label: "신나는", icon: LuZap, query: "energetic upbeat" },
  { label: "차분한", icon: LuLeaf, query: "calm relaxing" },
  { label: "밝은", icon: LuSun, query: "happy cheerful" },
  { label: "슬픈", icon: LuCloudRain, query: "sad melancholy" },
  { label: "로맨틱", icon: LuHeart, query: "romantic love" },
  { label: "몽환적", icon: LuMoon, query: "dreamy ambient" },
  { label: "다크", icon: LuCloudMoon, query: "dark moody" },
  { label: "그루비", icon: LuMusic, query: "groovy funk" },
  { label: "웅장한", icon: LuFilm, query: "epic cinematic" },
  { label: "레트로", icon: LuDisc3, query: "retro 80s synthwave" },
];

const GENRES: { label: string; icon: IconType; query: string }[] = [
  { label: "팝", icon: LuMic, query: "pop" },
  { label: "록", icon: LuGuitar, query: "rock" },
  { label: "힙합", icon: LuHeadphones, query: "hip-hop rap" },
  { label: "R&B", icon: LuMusic, query: "r&b soul" },
  { label: "재즈", icon: LuDisc3, query: "jazz" },
  { label: "클래식", icon: LuDisc3, query: "classical" },
  { label: "일렉트로닉", icon: LuActivity, query: "electronic edm" },
  { label: "인디", icon: LuLeaf, query: "indie" },
  { label: "K-Pop", icon: LuStar, query: "k-pop" },
  { label: "어쿠스틱", icon: LuRadio, query: "acoustic" },
];

const SITUATIONS: { label: string; icon: IconType; query: string }[] = [
  { label: "공부·작업", icon: LuLaptop, query: "study focus concentration" },
  { label: "드라이브", icon: LuCar, query: "driving road trip" },
  { label: "요리", icon: LuCookingPot, query: "cooking kitchen" },
  { label: "데이트", icon: LuHeart, query: "date night romantic" },
  { label: "파티", icon: LuPartyPopper, query: "party dance" },
  { label: "아침", icon: LuSunrise, query: "morning wake up" },
  { label: "심야", icon: LuMoonStar, query: "late night chill" },
  { label: "카페", icon: LuCoffee, query: "cafe lounge" },
  { label: "여행", icon: LuPlane, query: "travel adventure" },
  { label: "운동", icon: LuDumbbell, query: "workout gym" },
];

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = searchParams.get("q") || "";
  const { results, loading, search } = useSearch();
  const [inputValue, setInputValue] = useState(q);
  const [history, setHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // URL 쿼리 변경 시 검색 실행
  useEffect(() => {
    if (q) {
      addSearchHistory(q);
      search(q);
      setInputValue(q);
    }
  }, [q, search]);

  // 검색 기록 로드
  useEffect(() => {
    setHistory(getSearchHistory());
  }, [q]);

  const handleSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    addSearchHistory(trimmed);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [router]);

  const handleClear = () => {
    setInputValue("");
    router.push("/search");
    inputRef.current?.focus();
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    setHistory([]);
  };

  return (
    <div className="pb-4">
      {/* 검색창 */}
      <div className="mb-6">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-lineblack focus-within:bg-surface focus-within:ring-1 focus-within:ring-accent/30 transition-all">
          <IoSearch className="text-lightgray flex-shrink-0" size={20} />
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch(inputValue)}
            placeholder="곡, 아티스트, 앨범 검색..."
            className="bg-transparent text-base text-white placeholder:text-lightgray outline-none w-full"
            autoFocus={!q}
          />
          {inputValue && (
            <button onClick={handleClear} className="text-lightgray hover:text-white transition-colors">
              <IoClose size={20} />
            </button>
          )}
        </div>
      </div>

      {/* 검색 결과 */}
      {q && (
        <>
          <h1 className="text-xl sm:text-2xl font-bold mb-1">
            &ldquo;{q}&rdquo; 검색 결과
          </h1>
          <SearchResults results={results} loading={loading} />
        </>
      )}

      {/* 검색어 없을 때: 탐색 콘텐츠 */}
      {!q && (
        <div className="space-y-8">
          {/* 최근 검색 */}
          {history.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold">최근 검색</h2>
                <button
                  onClick={handleClearHistory}
                  className="text-xs text-lightgray hover:text-white transition-colors"
                >
                  전체 삭제
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map((h) => (
                  <button
                    key={h}
                    onClick={() => handleSearch(h)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lineblack text-sm text-lightgray hover:bg-border hover:text-white transition-colors"
                  >
                    <IoTimeOutline size={14} />
                    {h}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Moody 인사 */}
          <div className="flex items-center gap-3 mb-6">
            <MoodyAvatar size="md" className="shrink-0" />
            <div>
              <p className="text-lg font-bold">뭐 듣고 싶어? 찾아줄게!</p>
              <p className="text-xs text-lightgray">분위기, 장르, 상황별로도 골라볼 수 있어</p>
            </div>
          </div>

          {/* 분위기로 찾기 */}
          <section>
            <h2 className="text-lg font-bold mb-3">분위기로 찾아보자</h2>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.label}
                    onClick={() => handleSearch(m.query)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-lineblack text-sm font-medium text-lightgray hover:bg-border hover:text-white transition-colors"
                  >
                    <Icon size={14} className="shrink-0" /> {m.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 장르 */}
          <section>
            <h2 className="text-lg font-bold mb-3">장르별 탐색</h2>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => {
                const Icon = g.icon;
                return (
                  <button
                    key={g.label}
                    onClick={() => handleSearch(g.query)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-lineblack text-sm font-medium text-lightgray hover:bg-border hover:text-white transition-colors"
                  >
                    <Icon size={14} className="shrink-0" /> {g.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 상황 */}
          <section>
            <h2 className="text-lg font-bold mb-3">지금 뭐 하고 있어?</h2>
            <div className="flex flex-wrap gap-2">
              {SITUATIONS.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.label}
                    onClick={() => handleSearch(s.query)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-lineblack text-sm font-medium text-lightgray hover:bg-border hover:text-white transition-colors"
                  >
                    <Icon size={14} className="shrink-0" /> {s.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[40vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
