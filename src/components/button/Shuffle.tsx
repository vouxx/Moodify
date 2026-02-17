"use client";

import { IoMdShuffle } from "react-icons/io";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function ShuffleButton() {
  const { shuffle, toggleShuffle } = usePlayer();

  return (
    <Button title="무작위" onClick={toggleShuffle}>
      <IoMdShuffle
        size="22"
        className={shuffle ? "" : "svgIcon"}
        color={shuffle ? "#1db954" : undefined}
      />
    </Button>
  );
}
