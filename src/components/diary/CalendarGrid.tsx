"use client";

import type { MonthData } from "@/types/diary";

const MOOD_DOT_COLORS: Record<string, string> = {
  energetic: "bg-orange-400",
  calm: "bg-blue-300",
  happy: "bg-yellow-400",
  sad: "bg-indigo-400",
  romantic: "bg-pink-400",
  dreamy: "bg-purple-400",
  dark: "bg-slate-500",
  groovy: "bg-green-400",
  epic: "bg-amber-400",
  nostalgic: "bg-rose-400",
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

interface CalendarGridProps {
  year: number;
  month: number;
  data: MonthData;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export default function CalendarGrid({
  year,
  month,
  data,
  selectedDate,
  onSelectDate,
}: CalendarGridProps) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div>
      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs text-white/40 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} className="aspect-square" />;
          }

          const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayData = data.days[dateStr];
          const hasNote = !!data.notes[dateStr];
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 text-sm transition-all ${
                isSelected
                  ? "bg-accent/20 text-white ring-1 ring-accent/50"
                  : isToday
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5"
              }`}
            >
              <span className={isToday ? "font-bold" : ""}>{day}</span>

              {/* 무드 도트 */}
              {dayData && dayData.moods.length > 0 && (
                <div className="flex gap-0.5">
                  {dayData.moods.slice(0, 3).map((mood) => (
                    <div
                      key={mood}
                      className={`w-1.5 h-1.5 rounded-full ${MOOD_DOT_COLORS[mood] ?? "bg-white/30"}`}
                    />
                  ))}
                </div>
              )}

              {/* 메모 표시 */}
              {hasNote && !dayData && (
                <div className="w-1.5 h-1.5 rounded-full bg-accent/60" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
