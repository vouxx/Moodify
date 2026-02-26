"use client";

import { usePlayer } from "@/lib/playerContext";
import { LuAudioLines } from "react-icons/lu";

export default function DjModeButton() {
  const { djMode, toggleDjMode } = usePlayer();

  return (
    <button
      onClick={toggleDjMode}
      title={djMode ? "MOODY DJ 끄기" : "MOODY DJ 켜기"}
      className={`p-1.5 transition-colors ${
        djMode ? "text-pink" : "text-white opacity-70 hover:opacity-100"
      }`}
    >
      <LuAudioLines size={18} />
    </button>
  );
}
