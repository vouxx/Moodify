"use client";

import type { Mood } from "@/lib/recommend";

const MOODS: { id: Mood; label: string; emoji: string; color: string }[] = [
  { id: "energetic", label: "신나는", emoji: "⚡", color: "from-orange to-[#ff6b00]" },
  { id: "calm", label: "차분한", emoji: "🌿", color: "from-[#2d8a4e] to-[#1a5c32]" },
  { id: "happy", label: "밝은", emoji: "☀️", color: "from-[#f59e0b] to-[#d97706]" },
  { id: "sad", label: "슬픈", emoji: "🌧️", color: "from-[#6366f1] to-[#4338ca]" },
  { id: "romantic", label: "로맨틱", emoji: "💜", color: "from-[#ec4899] to-[#be185d]" },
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
                ? `bg-gradient-to-r ${mood.color} text-white scale-105`
                : "bg-[#282828] text-lightgray hover:bg-[#3a3a3a] hover:text-white"
            }`}
          >
            {mood.emoji} {mood.label}
          </button>
        ))}
      </div>
    </div>
  );
}
