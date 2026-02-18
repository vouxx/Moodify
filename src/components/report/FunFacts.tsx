"use client";

import type { Badge } from "@/types/report";
import type { IconType } from "react-icons";
import { LuCompass, LuGem, LuTrendingUp, LuMoon, LuSunrise, LuPalette } from "react-icons/lu";
import { getBadgesComment } from "@/lib/moodyVoice";

const BADGE_ICONS: Record<string, IconType> = {
  explorer: LuCompass,
  "gem-hunter": LuGem,
  trendsetter: LuTrendingUp,
  "night-owl": LuMoon,
  "morning-person": LuSunrise,
  "mood-master": LuPalette,
};

interface Props {
  badges: Badge[];
}

export default function FunFacts({ badges }: Props) {
  if (badges.length === 0) return null;

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="rounded-xl bg-lineblack p-4">
      <h3 className="text-sm font-semibold mb-1">뱃지</h3>
      <p className="text-[10px] text-lightgray mb-3">{getBadgesComment(unlockedCount, badges.length)}</p>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {badges.map((badge) => {
          const Icon = BADGE_ICONS[badge.id] ?? LuCompass;
          return (
            <div
              key={badge.id}
              className={`py-2 px-1 rounded-lg text-center ${
                badge.unlocked
                  ? "bg-white/5 border border-pink/20"
                  : "bg-white/[0.02] opacity-40"
              }`}
            >
              <Icon size={20} className="mx-auto mb-1" />
              <p className="text-[11px] font-semibold truncate">{badge.title}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
