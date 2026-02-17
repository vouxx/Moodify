"use client";

import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import LyricsPanel from "@/components/lyrics/LyricsPanel";

export default function DynamicBackground({ children }: { children: React.ReactNode }) {
  const { currentTrack } = usePlayer();
  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  const style = color
    ? { backgroundImage: `linear-gradient(to bottom, rgba(${color}, 0.12) 0%, transparent 400px)` }
    : {};

  return (
    <div
      className="relative flex-1 min-w-0 glass-panel overflow-hidden pb-5 transition-all duration-700"
      style={style}
    >
      {children}
      <LyricsPanel />
    </div>
  );
}
