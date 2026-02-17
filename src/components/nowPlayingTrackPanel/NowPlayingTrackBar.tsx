"use client";

import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";

export default function NowPlayingTrackBar() {
  const { progress, duration, seek } = usePlayer();

  const handleSeek = (e: React.MouseEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    seek(Number(target.value));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(Number(e.target.value));
  };

  return (
    <div className="flex flex-row justify-between items-center w-full mt-1">
      <span className="inline-block text-lightgray text-xs min-w-10 leading-6 text-right">
        {formatDuration(progress * 1000)}
      </span>
      <div className="relative w-full max-w-[608px] mx-2.5" id="playerBarBox">
        <input
          id="playBarRange"
          className="input_range"
          type="range"
          min={0}
          max={duration || 0}
          value={progress}
          step={0.1}
          onChange={handleChange}
          onMouseUp={handleSeek}
        />
      </div>
      <span className="inline-block text-lightgray text-xs min-w-10 leading-6 text-left">
        {formatDuration(duration * 1000)}
      </span>
    </div>
  );
}
