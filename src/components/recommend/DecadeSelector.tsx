"use client";

import type { Decade } from "@/lib/recommend";
import type { IconType } from "react-icons";
import { LuFlame, LuSmartphone, LuDisc3, LuRadio, LuGamepad2, LuPalette, LuFilm } from "react-icons/lu";

const DECADES: { id: Decade; label: string; icon: IconType }[] = [
  { id: "2020s", label: "2020년대", icon: LuFlame },
  { id: "2010s", label: "2010년대", icon: LuSmartphone },
  { id: "2000s", label: "2000년대", icon: LuDisc3 },
  { id: "90s", label: "90년대", icon: LuRadio },
  { id: "80s", label: "80년대", icon: LuGamepad2 },
  { id: "70s", label: "70년대", icon: LuPalette },
  { id: "older", label: "그 이전", icon: LuFilm },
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
        {DECADES.map((d) => {
          const Icon = d.icon;
          return (
            <button
              key={d.id}
              onClick={() => onSelect(selected === d.id ? null : d.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === d.id
                  ? "bg-accent text-white scale-105 shadow-sm shadow-black/5"
                  : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
              }`}
            >
              <Icon size={14} className="shrink-0" /> {d.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
