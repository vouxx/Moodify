"use client";

import { LuVolume2, LuVolumeX } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function VolumeButton() {
  const { volume, toggleMute } = usePlayer();

  const Icon = volume === 0 ? LuVolumeX : LuVolume2;

  return (
    <Button title={volume === 0 ? "음소거 해제" : "음소거"} onClick={toggleMute}>
      <Icon size={18} className="text-white opacity-70" />
    </Button>
  );
}
