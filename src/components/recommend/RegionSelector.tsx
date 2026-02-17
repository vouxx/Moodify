"use client";

import type { Region } from "@/lib/recommend";

const REGIONS: { id: Region; label: string; emoji: string }[] = [
  { id: "korea", label: "한국", emoji: "🇰🇷" },
  { id: "us-uk", label: "미국/영국", emoji: "🇺🇸" },
  { id: "japan", label: "일본", emoji: "🇯🇵" },
  { id: "latin", label: "중남미", emoji: "🌎" },
  { id: "france", label: "프랑스", emoji: "🇫🇷" },
  { id: "africa", label: "아프리카", emoji: "🌍" },
];

interface Props {
  selected: Region | null;
  onSelect: (region: Region | null) => void;
}

export default function RegionSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">국가/지역</h3>
      <div className="flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            onClick={() => onSelect(selected === r.id ? null : r.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === r.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {r.emoji} {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
