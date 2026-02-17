"use client";

import type { Mood } from "@/lib/recommend";

const MOODS: { id: Mood; label: string; emoji: string; color: string }[] = [
  { id: "energetic", label: "신나는", emoji: "⚡", color: "from-orange-500 to-amber-600" },
  { id: "calm", label: "차분한", emoji: "🌿", color: "from-teal-500 to-emerald-600" },
  { id: "happy", label: "밝은", emoji: "☀️", color: "from-yellow-400 to-orange-500" },
  { id: "sad", label: "슬픈", emoji: "🌧️", color: "from-serenity to-[#7B9BC5]" },
  { id: "romantic", label: "로맨틱", emoji: "💜", color: "from-rose to-[#E8A0A0]" },
  { id: "dreamy", label: "몽환적", emoji: "🌙", color: "from-purple-400 to-indigo-500" },
  { id: "dark", label: "다크", emoji: "🖤", color: "from-gray-600 to-zinc-800" },
  { id: "groovy", label: "그루비", emoji: "🕺", color: "from-fuchsia-500 to-pink-600" },
  { id: "epic", label: "웅장한", emoji: "🎬", color: "from-amber-600 to-red-700" },
  { id: "nostalgic", label: "레트로", emoji: "📼", color: "from-violet-400 to-purple-600" },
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
