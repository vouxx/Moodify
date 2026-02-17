"use client";

import type { Situation } from "@/lib/recommend";

const SITUATIONS: { id: Situation; label: string; emoji: string }[] = [
  { id: "studying", label: "공부·작업", emoji: "💻" },
  { id: "driving", label: "드라이브", emoji: "🚗" },
  { id: "cooking", label: "요리", emoji: "🍳" },
  { id: "dating", label: "데이트", emoji: "💕" },
  { id: "party", label: "파티", emoji: "🎉" },
  { id: "morning", label: "아침", emoji: "🌅" },
  { id: "latenight", label: "심야", emoji: "🌃" },
  { id: "cafe", label: "카페", emoji: "☕" },
  { id: "travel", label: "여행", emoji: "✈️" },
  { id: "gaming", label: "게임", emoji: "🎮" },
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
        {SITUATIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(selected === s.id ? null : s.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === s.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {s.emoji} {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
