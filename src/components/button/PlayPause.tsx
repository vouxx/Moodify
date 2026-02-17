"use client";

import { HiPlay, HiPause } from "react-icons/hi";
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
      {isPlaying && currentTrack ? (
        <HiPause size="40" className="text-pink" />
      ) : (
        <HiPlay size="40" className="text-pink" />
      )}
    </Button>
  );
}
