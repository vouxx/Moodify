"use client";

import type { Genre } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuMic, LuGuitar, LuHeadphones, LuMusic, LuDisc3, LuActivity, LuLeaf, LuSkull, LuGlobe, LuRadio, LuStar, LuCloudRain } from "react-icons/lu";

const GENRES: { id: Genre; label: string; icon: IconType }[] = [
  { id: "pop", label: "팝", icon: LuMic },
  { id: "rock", label: "록", icon: LuGuitar },
  { id: "hip-hop", label: "힙합", icon: LuHeadphones },
  { id: "r-n-b", label: "R&B", icon: LuMusic },
  { id: "jazz", label: "재즈", icon: LuDisc3 },
  { id: "classical", label: "클래식", icon: LuDisc3 },
  { id: "electronic", label: "일렉트로닉", icon: LuActivity },
  { id: "indie", label: "인디", icon: LuLeaf },
  { id: "metal", label: "메탈", icon: LuSkull },
  { id: "folk", label: "포크", icon: LuGlobe },
  { id: "acoustic", label: "어쿠스틱", icon: LuRadio },
  { id: "k-pop", label: "K-Pop", icon: LuStar },
  { id: "lo-fi", label: "Lo-fi", icon: LuCloudRain },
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
        {GENRES.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              onClick={() => onSelect(selected === g.id ? null : g.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === g.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {g.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
