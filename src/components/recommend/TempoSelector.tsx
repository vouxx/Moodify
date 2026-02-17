"use client";

import type { Tempo } from "@/lib/recommend";

const TEMPOS: { id: Tempo; label: string; emoji: string }[] = [
  { id: "slow", label: "느린", emoji: "🐢" },
  { id: "medium", label: "보통", emoji: "🚶" },
  { id: "fast", label: "빠른", emoji: "🏃" },
  { id: "very-fast", label: "아주 빠른", emoji: "⚡" },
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
        {TEMPOS.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(selected === t.id ? null : t.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === t.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
