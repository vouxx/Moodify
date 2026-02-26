"use client";

import { LuText } from "react-icons/lu";
import { usePlayer } from "@/lib/playerContext";
import Button from "./common/Button";

export default function LyricsButton() {
  const { rightPanelTab, setRightPanelTab } = usePlayer();
  const isActive = rightPanelTab === "lyrics";

  const handleClick = () => {
    setRightPanelTab(isActive ? "queue" : "lyrics");
  };

  return (
    <Button title='가사' onClick={handleClick}>
      <LuText
        size={18}
        className={`transition-colors ${
          isActive ? "text-pink" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
