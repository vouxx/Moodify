"use client";

import type { Genre } from "@/lib/recommend";

const GENRES: { id: Genre; label: string; emoji: string }[] = [
  { id: "pop", label: "팝", emoji: "🎤" },
  { id: "rock", label: "록", emoji: "🎸" },
  { id: "hip-hop", label: "힙합", emoji: "🎧" },
  { id: "r-n-b", label: "R&B", emoji: "🎵" },
  { id: "jazz", label: "재즈", emoji: "🎷" },
  { id: "classical", label: "클래식", emoji: "🎻" },
  { id: "electronic", label: "일렉트로닉", emoji: "🎹" },
  { id: "indie", label: "인디", emoji: "🌿" },
  { id: "metal", label: "메탈", emoji: "🤘" },
  { id: "folk", label: "포크", emoji: "🪕" },
  { id: "acoustic", label: "어쿠스틱", emoji: "🪗" },
  { id: "k-pop", label: "K-Pop", emoji: "🇰🇷" },
];

interface Props {
  selected: Genre | null;
  onSelect: (genre: Genre | null) => void;
}

export default function GenreSelector({ selected, onSelect }: Props) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">장르</h3>
      <div className="flex flex-wrap gap-2">
        {GENRES.map((g) => (
          <button
            key={g.id}
            onClick={() => onSelect(selected === g.id ? null : g.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected === g.id
                ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            {g.emoji} {g.label}
          </button>
        ))}
      </div>
    </div>
  );
}
