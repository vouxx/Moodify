"use client";

import type { Mood } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuZap, LuLeaf, LuSun, LuCloudRain, LuHeart, LuMoon, LuCloudMoon, LuMusic, LuFilm, LuDisc3 } from "react-icons/lu";

const MOODS: { id: Mood; label: string; icon: IconType; color: string }[] = [
  { id: "energetic", label: "신나는", icon: LuZap, color: "from-orange-500 to-amber-600" },
  { id: "calm", label: "차분한", icon: LuLeaf, color: "from-teal-500 to-emerald-600" },
  { id: "happy", label: "밝은", icon: LuSun, color: "from-yellow-400 to-orange-500" },
  { id: "sad", label: "슬픈", icon: LuCloudRain, color: "from-serenity to-[#7B9BC5]" },
  { id: "romantic", label: "로맨틱", icon: LuHeart, color: "from-rose to-[#E8A0A0]" },
  { id: "dreamy", label: "몽환적", icon: LuMoon, color: "from-purple-400 to-indigo-500" },
  { id: "dark", label: "다크", icon: LuCloudMoon, color: "from-gray-600 to-zinc-800" },
  { id: "groovy", label: "그루비", icon: LuMusic, color: "from-fuchsia-500 to-pink-600" },
  { id: "epic", label: "웅장한", icon: LuFilm, color: "from-amber-600 to-red-700" },
  { id: "nostalgic", label: "레트로", icon: LuDisc3, color: "from-violet-400 to-purple-600" },
];

interface Props {
  selected: Mood | null;
  onSelect: (mood: Mood | null) => void;
}

export default function MoodSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">분위기</h3>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((mood) => {
          const Icon = mood.icon;
          return (
            <button
              key={mood.id}
              onClick={() => onSelect(selected === mood.id ? null : mood.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === mood.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {mood.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
