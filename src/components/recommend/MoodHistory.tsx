"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { MOOD_LABELS, FEELING_LABELS } from "@/lib/autoMood";
import type { MoodHistorySummary, MoodHistoryEntry } from "@/types/moodHistory";
import type { IconType } from "react-icons";
import { LuZap, LuLeaf, LuSmile, LuCloudRain, LuHeart, LuSparkles, LuCloudMoon, LuMusic, LuFilm, LuDisc3 } from "react-icons/lu";
import { MdTrendingUp, MdTrendingDown, MdTrendingFlat } from "react-icons/md";

const MOOD_ICONS: Record<string, IconType> = {
  energetic: LuZap,
  calm: LuLeaf,
  happy: LuSmile,
  sad: LuCloudRain,
  romantic: LuHeart,
  dreamy: LuSparkles,
  dark: LuCloudMoon,
  groovy: LuMusic,
  epic: LuFilm,
  nostalgic: LuDisc3,
};

interface Props {
  compact?: boolean;
}

function splitByWeek(entries: MoodHistoryEntry[]) {
  const now = Date.now();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const thisWeek: MoodHistoryEntry[] = [];
  const lastWeek: MoodHistoryEntry[] = [];

  for (const e of entries) {
    const age = now - new Date(e.timestamp).getTime();
    if (age < oneWeek) thisWeek.push(e);
    else if (age < oneWeek * 2) lastWeek.push(e);
  }
  return { thisWeek, lastWeek };
}

function countMoods(entries: MoodHistoryEntry[]) {
  const counts = new Map<string, number>();
  for (const e of entries) counts.set(e.mood, (counts.get(e.mood) ?? 0) + 1);
  return [...counts.entries()]
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count);
}

export default function MoodHistory({ compact }: Props) {
  const { data: session } = useSession();
  const [data, setData] = useState<MoodHistorySummary | null>(null);

  useEffect(() => {
    if (!session?.accessToken) return;

    let cancelled = false;
    fetch("/api/mood-history")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d) setData(d);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [session?.accessToken]);

  if (!data || data.recentEntries.length === 0) return null;

  if (compact) {
    return (
      <div className="rounded-xl bg-white/5 p-4">
        <h3 className="text-sm font-semibold mb-1">감정 기록</h3>
        <p className="text-[10px] text-lightgray mb-3">최근 기분 변화</p>
        <div className="space-y-2">
          {data.recentEntries.slice(0, 4).map((entry, i) => {
            const date = new Date(entry.timestamp);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            const moodLabel = MOOD_LABELS[entry.mood as keyof typeof MOOD_LABELS] ?? entry.mood;
            const MoodIcon = MOOD_ICONS[entry.mood] ?? LuMusic;
            return (
              <div key={`${entry.timestamp}-${i}`} className="flex items-center gap-2">
                <MoodIcon size={14} className="shrink-0 text-lightgray" />
                <span className="text-xs font-medium">{moodLabel}</span>
                <span className="text-[10px] text-lightgray ml-auto">{dateStr}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const { thisWeek, lastWeek } = splitByWeek(data.recentEntries);
  const thisWeekMoods = countMoods(thisWeek);
  const lastWeekMoods = countMoods(lastWeek);
  const lastWeekMap = new Map(lastWeekMoods.map((m) => [m.mood, m.count]));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {/* 왼쪽: 감정 타임라인 */}
      <div className="rounded-xl bg-lineblack p-4">
        <h3 className="text-sm font-semibold mb-1">감정 기록</h3>
        <p className="text-[10px] text-lightgray mb-3">최근 기분 변화</p>

        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {data.recentEntries.slice(0, 10).map((entry, i) => {
            const date = new Date(entry.timestamp);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            const timeStr = `${date.getHours()}시`;
            const moodLabel = MOOD_LABELS[entry.mood as keyof typeof MOOD_LABELS] ?? entry.mood;
            const MoodIcon = MOOD_ICONS[entry.mood] ?? LuMusic;

            return (
              <div
                key={`${entry.timestamp}-${i}`}
                className="flex-shrink-0 w-[80px] rounded-lg bg-white/5 p-2.5 text-center"
              >
                <div className="flex justify-center mb-1">
                  <MoodIcon size={18} />
                </div>
                <p className="text-[11px] font-medium truncate">{moodLabel}</p>
                <p className="text-[10px] text-lightgray">{dateStr} {timeStr}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 오른쪽: 지난주 비교 */}
      <div className="rounded-xl bg-lineblack p-4">
        <h3 className="text-sm font-semibold mb-1">지난주 비교</h3>
        <p className="text-[10px] text-lightgray mb-3">
          이번 주 {thisWeek.length}회 · 지난주 {lastWeek.length}회
        </p>

        {thisWeekMoods.length > 0 ? (
          <div className="space-y-2">
            {thisWeekMoods.slice(0, 5).map(({ mood, count }) => {
              const moodLabel = MOOD_LABELS[mood as keyof typeof MOOD_LABELS] ?? mood;
              const MoodIcon = MOOD_ICONS[mood] ?? LuMusic;
              const lastCount = lastWeekMap.get(mood) ?? 0;
              const diff = count - lastCount;

              return (
                <div key={mood} className="flex items-center gap-2">
                  <MoodIcon size={14} className="shrink-0 text-lightgray" />
                  <span className="text-xs font-medium w-14 truncate">{moodLabel}</span>
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-pink rounded-full transition-all"
                      style={{ width: `${Math.min((count / Math.max(...thisWeekMoods.map((m) => m.count))) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-lightgray w-4 text-right">{count}</span>
                  <span className={`flex items-center text-[10px] w-10 ${diff > 0 ? "text-pink" : diff < 0 ? "text-blue-400" : "text-lightgray/50"}`}>
                    {diff > 0 ? <MdTrendingUp size={12} /> : diff < 0 ? <MdTrendingDown size={12} /> : <MdTrendingFlat size={12} />}
                    <span className="ml-0.5">{diff > 0 ? `+${diff}` : diff === 0 ? "=" : diff}</span>
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-lightgray/50 text-center py-4">이번 주 기록이 아직 없어요</p>
        )}

        {lastWeek.length === 0 && thisWeek.length > 0 && (
          <p className="text-[10px] text-lightgray/40 mt-2">지난주 데이터 없음 — 비교 불가</p>
        )}
      </div>
    </div>
  );
}
