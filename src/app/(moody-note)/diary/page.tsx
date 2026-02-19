"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import CalendarGrid from "@/components/diary/CalendarGrid";
import DayDetail from "@/components/diary/DayDetail";
import type { MonthData } from "@/types/diary";

export default function DiaryPage() {
  const { status } = useSession();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState<MonthData>({ days: {}, notes: {}, diaryMoods: {} });
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/diary?year=${year}&month=${month}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [status, year, month]);

  const goMonth = useCallback((dir: -1 | 1) => {
    setSelectedDate(null);
    if (dir === -1) {
      if (month === 1) { setYear((y) => y - 1); setMonth(12); }
      else setMonth((m) => m - 1);
    } else {
      if (month === 12) { setYear((y) => y + 1); setMonth(1); }
      else setMonth((m) => m + 1);
    }
  }, [month]);

  const handleSaveNote = useCallback(async (date: string, note: string, mood: string | null) => {
    await fetch("/api/diary", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, note, mood }),
    });
    setData((prev) => {
      const newNotes = { ...prev.notes, [date]: note.trim() || undefined } as any;
      const newDiaryMoods = { ...prev.diaryMoods };
      if (mood) newDiaryMoods[date] = mood;
      else delete newDiaryMoods[date];
      // days에도 무드 반영
      const newDays = { ...prev.days };
      if (!newDays[date]) newDays[date] = { moods: [], entryCount: 0 };
      const moods = newDays[date].moods.filter((m) => m !== prev.diaryMoods?.[date]);
      if (mood && !moods.includes(mood)) moods.push(mood);
      newDays[date] = { ...newDays[date], moods };
      return { ...prev, notes: newNotes, diaryMoods: newDiaryMoods, days: newDays };
    });
  }, []);

  if (status !== "authenticated") {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <MoodyAvatar size="xl" className="mb-6 mx-auto" animate />
        <h1 className="text-2xl font-bold mb-2">음악 일기</h1>
        <p className="text-lightgray mb-1">
          매일 <span className="text-pink font-semibold">어떤 음악을 들었는지</span> 기록해줄게
        </p>
        <p className="text-lightgray/70 text-sm mb-6">
          캘린더에 그날의 무드와 메모를 남기고<br />
          나만의 음악 다이어리를 만들어보자
        </p>
        <div className="flex gap-3 mb-6">
          {["🎵", "📝", "🗓️"].map((emoji, i) => (
            <div
              key={i}
              className="w-14 h-14 rounded-2xl bg-lineblack flex items-center justify-center text-2xl"
            >
              {emoji}
            </div>
          ))}
        </div>
        <button
          onClick={() => signIn("spotify", { callbackUrl: "/diary" })}
          className="px-8 py-3 rounded-full font-semibold text-sm text-white bg-accent hover:bg-accent-hover transition-all hover:scale-105"
        >
          Spotify 로그인하고 시작하기
        </button>
      </div>
    );
  }

  // 월별 요약
  const totalEntries = Object.values(data.days).reduce((sum, d) => sum + d.entryCount, 0);
  const uniqueMoods = new Set(Object.values(data.days).flatMap((d) => d.moods));
  const totalNotes = Object.values(data.notes).filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:h-full">
      {/* 왼쪽: 캘린더 */}
      <div className="space-y-4 overflow-hidden">
        {/* 월 네비게이션 */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => goMonth(-1)}
            className="p-2 text-white/50 hover:text-white transition-colors"
          >
            <IoChevronBack size={20} />
          </button>
          <h2 className="text-lg font-semibold text-white">
            {year}년 {month}월
          </h2>
          <button
            onClick={() => goMonth(1)}
            className="p-2 text-white/50 hover:text-white transition-colors"
          >
            <IoChevronForward size={20} />
          </button>
        </div>

        {/* 월 요약 */}
        <div className="flex gap-3 text-xs text-white/40">
          <span>추천 {totalEntries}회</span>
          <span>무드 {uniqueMoods.size}종류</span>
          <span>메모 {totalNotes}개</span>
        </div>

        {/* 캘린더 */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          </div>
        ) : (
          <CalendarGrid
            year={year}
            month={month}
            data={data}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        )}
      </div>

      {/* 오른쪽: 날짜 상세 */}
      <div className="rounded-xl bg-white/5 border border-white/10 p-4 flex flex-col">
        {selectedDate ? (
          <DayDetail
            date={selectedDate}
            data={data}
            onSaveNote={handleSaveNote}
          />
        ) : (
          <div className="flex items-center justify-center h-48 text-white/20 text-sm">
            날짜를 선택해보세요
          </div>
        )}
      </div>
    </div>
  );
}
