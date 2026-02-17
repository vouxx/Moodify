"use client";

import { usePlayer } from "@/lib/playerContext";

export default function VolumeBar() {
  const { volume, setVolume } = usePlayer();

  return (
    <div className="relative w-full max-w-[608px] mx-2.5" id="playerBarBox">
      <input
        id="volumeBarRange"
        className="input_range"
        type="range"
        min={0}
        max={100}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
      />
    </div>
  );
}
