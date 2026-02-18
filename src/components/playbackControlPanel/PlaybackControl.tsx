"use client";

import LyricsButton from "../button/Lyrics";
import DeviceConnectButton from "../button/DeviceConnect";
import PlayListButton from "../button/PlayList";
import CrossfadeSlider from "@/components/settings/CrossfadeSlider";
import DjModeButton from "../button/DjMode";
import { usePlayer } from "@/lib/playerContext";

export default function PlaybackControl() {
  const { crossfadeDuration, setCrossfadeDuration } = usePlayer();

  return (
    <div className="flex justify-center items-center">
      <DjModeButton />
      <CrossfadeSlider value={crossfadeDuration} onChange={setCrossfadeDuration} />
      <LyricsButton />
      <PlayListButton />
      <DeviceConnectButton />
    </div>
  )
}
