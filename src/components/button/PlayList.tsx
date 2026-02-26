"use client";

import { LuListMusic } from "react-icons/lu";
import { usePlayer } from "@/lib/playerContext";
import Button from "@/components/button/common/Button";

export default function PlayListButton() {
  const { sidebarOpen, toggleSidebar } = usePlayer();

  return (
    <Button title="재생 목록" onClick={toggleSidebar}>
      <LuListMusic
        size={18}
        className={`transition-colors ${
          sidebarOpen ? "text-pink" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
