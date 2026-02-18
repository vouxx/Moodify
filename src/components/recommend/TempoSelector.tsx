"use client";

import type { Tempo } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuClock, LuPlay, LuFastForward, LuZap } from "react-icons/lu";

const TEMPOS: { id: Tempo; label: string; icon: IconType }[] = [
  { id: "slow", label: "느린", icon: LuClock },
  { id: "medium", label: "보통", icon: LuPlay },
  { id: "fast", label: "빠른", icon: LuFastForward },
  { id: "very-fast", label: "아주 빠른", icon: LuZap },
];

interface Props {
  selected: Tempo | null;
  onSelect: (tempo: Tempo | null) => void;
}

export default function TempoSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">템포</h3>
      <div className="flex flex-wrap gap-2">
        {TEMPOS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => onSelect(selected === t.id ? null : t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === t.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
