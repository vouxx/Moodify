"use client";

import type { Feeling } from "@/lib/recommend";

const FEELINGS: { id: Feeling; label: string; emoji: string; color: string }[] = [
  { id: "joyful", label: "행복", emoji: "😊", color: "from-amber-400 to-orange-500" },
  { id: "melancholy", label: "우울", emoji: "😔", color: "from-slate-500 to-gray-600" },
  { id: "focused", label: "집중", emoji: "🎯", color: "from-blue-500 to-indigo-600" },
  { id: "relaxed", label: "릴랙스", emoji: "😌", color: "from-emerald-500 to-teal-600" },
  { id: "workout", label: "운동", emoji: "💪", color: "from-rose-500 to-red-600" },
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
        {FEELINGS.map((feeling) => (
          <button
            key={feeling.id}
            onClick={() =>
              onSelect(selected === feeling.id ? null : feeling.id)
            }
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === feeling.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {feeling.emoji} {feeling.label}
          </button>
        ))}
      </div>
    </div>
  );
}
