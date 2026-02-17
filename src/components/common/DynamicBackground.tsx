"use client";

import { usePlayer } from "@/lib/playerContext";
import { useAlbumColor } from "@/lib/useAlbumColor";
import LyricsPanel from "@/components/lyrics/LyricsPanel";

export default function DynamicBackground({ children }: { children: React.ReactNode }) {
  const { currentTrack } = usePlayer();
  const imageUrl = currentTrack?.album.images[0]?.url ?? null;
  const color = useAlbumColor(imageUrl);

  const style = color
    ? { background: `linear-gradient(to bottom, rgba(${color}, 0.35) 0%, #151515 400px)` }
    : {};

  return (
    <div
      className="relative flex-1 min-w-0 rounded-lg bg-background transition-all duration-700"
      style={style}
    >
      {children}
      <LyricsPanel />
    </div>
  );
}
