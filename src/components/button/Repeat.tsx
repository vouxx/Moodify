"use client";

import { TbRepeatOnce, TbRepeat } from "react-icons/tb";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function RepeatButton() {
  const { repeat, toggleRepeat } = usePlayer();

  return (
    <Button title="반복" onClick={toggleRepeat}>
      {repeat === "one" ? (
        <TbRepeatOnce size="22" className="text-pink" />
      ) : (
        <TbRepeat
          size="22"
          className={repeat === "all" ? "text-pink" : "svgStrokeIcon"}
        />
      )}
    </Button>
  );
}
