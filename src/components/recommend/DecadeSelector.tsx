"use client";

import type { Decade } from "@/lib/recommend";

const DECADES: { id: Decade; label: string; emoji: string }[] = [
  { id: "2020s", label: "2020년대", emoji: "🔥" },
  { id: "2010s", label: "2010년대", emoji: "📱" },
  { id: "2000s", label: "2000년대", emoji: "💿" },
  { id: "90s", label: "90년대", emoji: "📼" },
  { id: "80s", label: "80년대", emoji: "🕹️" },
  { id: "70s", label: "70년대", emoji: "🌈" },
  { id: "older", label: "그 이전", emoji: "🎞️" },
];

interface Props {
  selected: Decade | null;
  onSelect: (decade: Decade | null) => void;
}

export default function DecadeSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">연대</h3>
      <div className="flex flex-wrap gap-2">
        {DECADES.map((d) => (
          <button
            key={d.id}
            onClick={() => onSelect(selected === d.id ? null : d.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === d.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {d.emoji} {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}
