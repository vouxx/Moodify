"use client";

import LyricsButton from "../button/Lyrics";
import DeviceConnectButton from "../button/DeviceConnect";
import PlayListButton from "../button/PlayList";
import DjModeButton from "../button/DjMode";

export default function PlaybackControl() {
  return (
    <div className="flex justify-center items-center">
      <DjModeButton />
      {/* 크로스페이드는 재생 로직에 아직 구현되지 않아 슬라이더 UI를 두지 않음 */}
      <LyricsButton />
      <PlayListButton />
      <DeviceConnectButton />
    </div>
  )
}
