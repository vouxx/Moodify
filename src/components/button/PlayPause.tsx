"use client";

import { LuPlay, LuPause } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function PlayButton() {
  const { isPlaying, togglePlay, currentTrack } = usePlayer();

  return (
    <Button
      title="재생/일시정지"
      id="playerBtn"
      onClick={togglePlay}
    >
      <div className="w-9 h-9 rounded-full bg-pink flex items-center justify-center">
        {isPlaying && currentTrack ? (
          <LuPause size={18} className="text-white" fill="white" stroke="white" />
        ) : (
          <LuPlay size={18} className="text-white ml-0.5" fill="white" stroke="white" />
        )}
      </div>
    </Button>
  );
}
