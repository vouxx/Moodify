"use client";

import { RiPlayList2Fill } from "react-icons/ri";
import { usePlayer } from "@/lib/playerContext";
import Button from "@/components/button/common/Button";

export default function PlayListButton() {
  const { sidebarOpen, toggleSidebar } = usePlayer();

  return (
    <Button title="재생 목록" onClick={toggleSidebar}>
      <RiPlayList2Fill
        size="20"
        className={`mx-auto fill-current transition-colors ${
          sidebarOpen ? "text-green opacity-100" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
