"use client";

import type { Situation } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuLaptop, LuCar, LuCookingPot, LuHeart, LuPartyPopper, LuSunrise, LuMoonStar, LuCoffee, LuPlane, LuGamepad2 } from "react-icons/lu";

const SITUATIONS: { id: Situation; label: string; icon: IconType }[] = [
  { id: "studying", label: "공부·작업", icon: LuLaptop },
  { id: "driving", label: "드라이브", icon: LuCar },
  { id: "cooking", label: "요리", icon: LuCookingPot },
  { id: "dating", label: "데이트", icon: LuHeart },
  { id: "party", label: "파티", icon: LuPartyPopper },
  { id: "morning", label: "아침", icon: LuSunrise },
  { id: "latenight", label: "심야", icon: LuMoonStar },
  { id: "cafe", label: "카페", icon: LuCoffee },
  { id: "travel", label: "여행", icon: LuPlane },
  { id: "gaming", label: "게임", icon: LuGamepad2 },
];

interface Props {
  selected: Situation | null;
  onSelect: (situation: Situation | null) => void;
}

export default function SituationSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">상황</h3>
      <div className="flex flex-wrap gap-2">
        {SITUATIONS.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(selected === s.id ? null : s.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === s.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
