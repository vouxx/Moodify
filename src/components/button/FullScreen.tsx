"use client";

import { BiFullscreen, BiExitFullscreen } from "react-icons/bi";
import { usePlayer } from "@/lib/playerContext";
import Button from "@/components/button/common/Button";

export default function FullScreenButton() {
  const { isFullscreen, toggleFullscreen } = usePlayer();

  return (
    <Button title={isFullscreen ? "전체화면 종료" : "전체화면"} onClick={toggleFullscreen}>
      {isFullscreen ? (
        <BiExitFullscreen size="20" className="mx-auto fill-current text-accent" />
      ) : (
        <BiFullscreen size="20" className="mx-auto fill-current text-white opacity-70" />
      )}
    </Button>
  );
}
