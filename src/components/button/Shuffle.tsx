"use client";

import { LuShuffle } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function ShuffleButton() {
  const { shuffle, toggleShuffle } = usePlayer();

  return (
    <Button title="무작위" onClick={toggleShuffle}>
      <LuShuffle
        size={18}
        className={`transition-colors ${shuffle ? "text-pink" : "text-white opacity-70"}`}
      />
    </Button>
  );
}
