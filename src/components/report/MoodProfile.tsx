"use client";

import { getMoodProfileComment } from "@/lib/moodyVoice";
import type { IconType } from "react-icons";
import { LuZap, LuLeaf, LuSmile, LuCloudRain, LuHeart, LuSparkles, LuCloudMoon, LuMusic, LuFilm, LuDisc3 } from "react-icons/lu";

interface MoodData {
  mood: string;
  label: string;
  count: number;
}

interface Props {
  distribution: MoodData[];
  topMood?: { mood: string; label: string };
}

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

export default function MoodProfile({ distribution, topMood }: Props) {
  if (distribution.length === 0) return null;

  const maxCount = distribution[0]?.count ?? 1;

  return (
    <div className="rounded-xl bg-lineblack p-4">
      <h3 className="text-sm font-semibold mb-1">무드 프로필</h3>
      {topMood && (
        <p className="text-[10px] text-lightgray mb-3">
          {getMoodProfileComment(topMood.label)}
        </p>
      )}

      <div className="space-y-1.5">
        {distribution.slice(0, 5).map((item) => {
          const Icon = MOOD_ICONS[item.mood] ?? LuMusic;
          return (
            <div key={item.mood} className="flex items-center gap-2">
              <Icon size={12} className="flex-shrink-0 text-lightgray" />
              <span className="text-[10px] text-lightgray w-[60px] truncate flex-shrink-0">
                {item.label}
              </span>
              <div className="flex-1 h-4 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-pink rounded-full transition-all duration-500"
                  style={{ width: `${Math.round((item.count / maxCount) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-lightgray w-6 flex-shrink-0">{item.count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
