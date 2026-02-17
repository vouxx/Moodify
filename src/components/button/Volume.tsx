"use client";

import {
  BsFillVolumeUpFill,
  BsFillVolumeMuteFill,
} from "react-icons/bs";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function VolumeButton() {
  const { volume, setVolume } = usePlayer();

  const toggleMute = () => {
    setVolume(volume > 0 ? 0 : 100);
  };

  const Icon = volume === 0 ? BsFillVolumeMuteFill : BsFillVolumeUpFill;

  return (
    <Button title="볼륨" onClick={toggleMute}>
      <Icon size="20" className="svgIcon fill-current text-white opacity-70" />
    </Button>
  );
}
