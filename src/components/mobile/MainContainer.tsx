"use client";

import { usePlayer } from "@/lib/playerContext";

export default function MainContainer({ children }: { children: React.ReactNode }) {
  const { currentTrack } = usePlayer();
  const hasPlayer = !!currentTrack;

  return (
    <div
      className={`fixed inset-0 flex flex-col overflow-hidden text-white gap-1.5 p-1.5 ${
        hasPlayer ? "pb-[116px]" : "pb-[60px]"
      } md:pb-1.5`}
    >
      {children}
    </div>
  );
}
