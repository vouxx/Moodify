"use client";

import { usePlayer } from "@/lib/playerContext";
import { TbWaveSine } from "react-icons/tb";

export default function DjModeButton() {
  const { djMode, toggleDjMode } = usePlayer();

  return (
    <button
      onClick={toggleDjMode}
      title={djMode ? "MOODY DJ 끄기" : "MOODY DJ 켜기"}
      className={`p-1.5 transition-colors ${
        djMode ? "text-pink" : "text-lightgray hover:text-white"
      }`}
    >
      <TbWaveSine className="text-lg" />
    </button>
  );
}
