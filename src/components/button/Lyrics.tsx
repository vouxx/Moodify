"use client";

import { MdOutlineLyrics } from 'react-icons/md';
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
      <MdOutlineLyrics
        size='20'
        className={`mx-auto fill-current transition-colors ${
          isActive ? "text-green" : "text-white"
        }`}
      />
    </Button>
  );
}
