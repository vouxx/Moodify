"use client";

import type { Feeling } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuSmile, LuFrown, LuTarget, LuDroplets, LuDumbbell, LuMoonStar, LuShield, LuBed, LuFlame, LuRocket } from "react-icons/lu";

const FEELINGS: { id: Feeling; label: string; icon: IconType; color: string }[] = [
  { id: "joyful", label: "행복", icon: LuSmile, color: "from-amber-400 to-orange-500" },
  { id: "melancholy", label: "우울", icon: LuFrown, color: "from-slate-500 to-gray-600" },
  { id: "focused", label: "집중", icon: LuTarget, color: "from-blue-500 to-indigo-600" },
  { id: "relaxed", label: "릴랙스", icon: LuDroplets, color: "from-emerald-500 to-teal-600" },
  { id: "workout", label: "운동", icon: LuDumbbell, color: "from-rose-500 to-red-600" },
  { id: "lonely", label: "외로운", icon: LuMoonStar, color: "from-indigo-400 to-slate-600" },
  { id: "confident", label: "자신감", icon: LuShield, color: "from-yellow-500 to-amber-600" },
  { id: "sleepy", label: "졸린", icon: LuBed, color: "from-blue-300 to-indigo-400" },
  { id: "angry", label: "화난", icon: LuFlame, color: "from-red-500 to-orange-600" },
  { id: "adventurous", label: "설렘", icon: LuRocket, color: "from-cyan-400 to-blue-500" },
];

interface Props {
  selected: Feeling | null;
  onSelect: (feeling: Feeling | null) => void;
}

export default function FeelingSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">기분</h3>
      <div className="flex flex-wrap gap-2">
        {FEELINGS.map((feeling) => {
          const Icon = feeling.icon;
          return (
            <button
              key={feeling.id}
              onClick={() =>
                onSelect(selected === feeling.id ? null : feeling.id)
              }
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === feeling.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {feeling.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
