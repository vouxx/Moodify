"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { MOOD_LABELS, FEELING_LABELS } from "@/lib/autoMood";
import type { MoodHistorySummary } from "@/types/moodHistory";
import type { IconType } from "react-icons";
import { LuZap, LuLeaf, LuSmile, LuCloudRain, LuHeart, LuSparkles, LuCloudMoon, LuMusic, LuFilm, LuDisc3 } from "react-icons/lu";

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

  const weekAgo = data.weekAgoEntry;

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">네 감정 기록이야</h2>
      <p className="text-xs text-lightgray mb-3">어떤 기분으로 음악 들었는지 모아봤어</p>

      {/* 지난주 이맘때 카드 */}
      {weekAgo && (() => {
        const WeekIcon = MOOD_ICONS[weekAgo.mood] ?? LuMusic;
        return (
          <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 mb-4">
            <p className="text-xs text-lightgray mb-1">지난주 이맘때</p>
            <p className="text-sm font-medium flex items-center gap-1.5">
              <WeekIcon size={16} className="shrink-0" />
              {MOOD_LABELS[weekAgo.mood as keyof typeof MOOD_LABELS] ?? weekAgo.mood} &{" "}
              {FEELING_LABELS[weekAgo.feeling as keyof typeof FEELING_LABELS] ?? weekAgo.feeling}{" "}
              기분이었어요
            </p>
          </div>
        );
      })()}

      {/* 최근 무드 타임라인 */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {data.recentEntries.slice(0, 10).map((entry, i) => {
          const date = new Date(entry.timestamp);
          const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
          const timeStr = `${date.getHours()}시`;
          const moodLabel = MOOD_LABELS[entry.mood as keyof typeof MOOD_LABELS] ?? entry.mood;
          const MoodIcon = MOOD_ICONS[entry.mood] ?? LuMusic;

          return (
            <div
              key={`${entry.timestamp}-${i}`}
              className="flex-shrink-0 w-[90px] rounded-xl bg-lineblack p-3 text-center"
            >
              <div className="flex justify-center mb-1">
                <MoodIcon size={20} />
              </div>
              <p className="text-xs font-medium truncate">{moodLabel}</p>
              <p className="text-xs text-lightgray">{dateStr}</p>
              <p className="text-xs text-lightgray">{timeStr}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
