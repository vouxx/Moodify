"use client";

import type { Feeling } from "@/lib/recommend";

const FEELINGS: { id: Feeling; label: string; emoji: string; color: string }[] = [
  { id: "joyful", label: "행복", emoji: "😊", color: "from-[#f59e0b] to-[#f97316]" },
  { id: "melancholy", label: "우울", emoji: "😔", color: "from-[#6b7280] to-[#4b5563]" },
  { id: "focused", label: "집중", emoji: "🎯", color: "from-blue to-[#1565c0]" },
  { id: "relaxed", label: "릴랙스", emoji: "😌", color: "from-[#10b981] to-[#059669]" },
  { id: "workout", label: "운동", emoji: "💪", color: "from-[#ef4444] to-[#dc2626]" },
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
                ? `bg-gradient-to-r ${feeling.color} text-white scale-105`
                : "bg-[#282828] text-lightgray hover:bg-[#3a3a3a] hover:text-white"
            }`}
          >
            {feeling.emoji} {feeling.label}
          </button>
        ))}
      </div>
    </div>
  );
}
