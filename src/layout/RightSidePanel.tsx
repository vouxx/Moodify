"use client";

import { usePlayer } from "@/lib/playerContext";
import RightSide from "./RightSide";

export default function RightSidePanel() {
  const { sidebarOpen } = usePlayer();

  return (
    <div
      className={`
        hidden lg:flex flex-col ml-2 rounded-lg bg-background
        transition-all duration-300 ease-in-out overflow-hidden
        ${sidebarOpen ? "w-[280px] min-w-[280px] opacity-100" : "w-0 min-w-0 ml-0 opacity-0"}
      `}
    >
      {sidebarOpen && <RightSide />}
    </div>
  );
}
