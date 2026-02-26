"use client";

import { LuMaximize, LuMinimize } from "react-icons/lu";
import { usePlayer } from "@/lib/playerContext";
import Button from "@/components/button/common/Button";

export default function FullScreenButton() {
  const { isFullscreen, toggleFullscreen } = usePlayer();

  return (
    <Button title={isFullscreen ? "전체화면 종료" : "전체화면"} onClick={toggleFullscreen}>
      {isFullscreen ? (
        <LuMinimize size={18} className="text-pink transition-colors" />
      ) : (
        <LuMaximize size={18} className="text-white opacity-70 transition-colors" />
      )}
    </Button>
  );
}
