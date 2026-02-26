"use client";

import { LuVolume2, LuVolumeX } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function VolumeButton() {
  const { volume, setVolume } = usePlayer();

  const toggleMute = () => {
    setVolume(volume > 0 ? 0 : 100);
  };

  const Icon = volume === 0 ? LuVolumeX : LuVolume2;

  return (
    <Button title="볼륨" onClick={toggleMute}>
      <Icon size={18} className="text-white opacity-70" />
    </Button>
  );
}
