"use client";

import type { Region } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuMapPin, LuGlobe, LuCircleDot, LuSun, LuLandmark, LuEarth } from "react-icons/lu";

const REGIONS: { id: Region; label: string; icon: IconType }[] = [
  { id: "korea", label: "한국", icon: LuMapPin },
  { id: "us-uk", label: "미국/영국", icon: LuGlobe },
  { id: "japan", label: "일본", icon: LuCircleDot },
  { id: "latin", label: "중남미", icon: LuSun },
  { id: "france", label: "프랑스", icon: LuLandmark },
  { id: "africa", label: "아프리카", icon: LuEarth },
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
        {REGIONS.map((r) => {
          const Icon = r.icon;
          return (
            <button
              key={r.id}
              onClick={() => onSelect(selected === r.id ? null : r.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === r.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {r.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
