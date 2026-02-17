"use client";

import type { Mood } from "@/lib/recommend";

const MOODS: { id: Mood; label: string; emoji: string; color: string }[] = [
  { id: "energetic", label: "신나는", emoji: "⚡", color: "from-orange-500 to-amber-600" },
  { id: "calm", label: "차분한", emoji: "🌿", color: "from-teal-500 to-emerald-600" },
  { id: "happy", label: "밝은", emoji: "☀️", color: "from-yellow-400 to-orange-500" },
  { id: "sad", label: "슬픈", emoji: "🌧️", color: "from-serenity to-[#7B9BC5]" },
  { id: "romantic", label: "로맨틱", emoji: "💜", color: "from-rose to-[#E8A0A0]" },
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
        {MOODS.map((mood) => (
          <button
            key={mood.id}
            onClick={() => onSelect(selected === mood.id ? null : mood.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === mood.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {mood.emoji} {mood.label}
          </button>
        ))}
      </div>
    </div>
  );
}
