"use client";

import type { ListeningPatternData, TimePeriod } from "@/lib/listeningPatterns";
import type { IconType } from "react-icons";
import { LuMoonStar, LuSunrise, LuSun, LuSunset, LuMoon } from "react-icons/lu";

const PERIOD_ICONS: Record<TimePeriod["key"], IconType> = {
  dawn: LuMoonStar,
  morning: LuSunrise,
  afternoon: LuSun,
  evening: LuSunset,
  night: LuMoon,
};

interface Props {
  data?: ListeningPatternData | null;
  compact?: boolean;
}

export default function ListeningPatterns({ data, compact }: Props) {
  if (!data) return null;

  const maxCount = Math.max(...data.periods.map((p) => p.trackCount), 1);

  if (compact) {
    return (
      <div className="rounded-xl bg-lineblack p-4">
        <h3 className="text-sm font-semibold mb-1">리스닝 패턴</h3>
        <p className="text-[10px] text-lightgray mb-3">최근 재생 기록 기반</p>

        <div className="grid grid-cols-5 gap-1.5">
          {data.periods.map((period) => {
            const isPeak = period.key === data.peakPeriod.key && period.trackCount > 0;
            const Icon = PERIOD_ICONS[period.key];

            return (
              <div
                key={period.key}
                className={`rounded-lg py-2 px-1 text-center ${
                  isPeak ? "bg-pink/15 ring-1 ring-pink/30" : "bg-white/5"
                }`}
              >
                <Icon size={14} className="mx-auto mb-1" />
                <p className="text-[10px] font-medium">{period.label}</p>
                <p className={`text-xs font-bold mt-0.5 ${isPeak ? "text-pink" : ""}`}>
                  {period.trackCount}곡
                </p>
              </div>
            );
          })}
        </div>

        {data.insight && (
          <p className="text-[10px] text-lightgray mt-2">{data.insight}</p>
        )}
      </div>
    );
  }

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="text-lg font-bold mb-1">언제 음악 많이 듣는지 봤어</h2>
      <p className="text-xs text-lightgray mb-3">최근 재생 기록으로 분석해봤어</p>

      <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {data.periods.map((period) => {
          const isPeak = period.key === data.peakPeriod.key && period.trackCount > 0;
          const intensity = period.trackCount / maxCount;
          const Icon = PERIOD_ICONS[period.key];

          return (
            <div
              key={period.key}
              className={`flex-shrink-0 w-[110px] rounded-xl p-3 text-center transition-colors ${
                isPeak
                  ? "bg-accent/20 border border-accent/30"
                  : "bg-lineblack border border-transparent"
              }`}
            >
              <div className="flex justify-center mb-1">
                <Icon size={24} />
              </div>
              <p className="text-xs font-semibold mb-0.5">{period.label}</p>
              <p className="text-xs text-lightgray mb-2">{period.hourRange}</p>

              <div className="h-1 bg-white/10 rounded-full mb-2 overflow-hidden">
                <div
                  className="h-full bg-pink rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(intensity * 100, 4)}%` }}
                />
              </div>

              <p className={`text-sm font-bold ${isPeak ? "text-pink" : ""}`}>
                {period.trackCount}곡
              </p>
              {period.topGenres[0] && (
                <p className="text-xs text-lightgray truncate mt-0.5">
                  {period.topGenres[0]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {data.insight && (
        <p className="text-sm text-lightgray mt-3">{data.insight}</p>
      )}
    </div>
  );
}
