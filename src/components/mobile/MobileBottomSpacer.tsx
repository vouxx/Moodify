"use client";

import { usePlayer } from "@/lib/playerContext";

/** MiniPlayer가 보일 때만 스크롤 영역 하단에 여백 추가 */
export default function MobileBottomSpacer() {
  const { currentTrack } = usePlayer();
  if (!currentTrack) return null;
  return <div className="h-16 md:hidden shrink-0" />;
}
