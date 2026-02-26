"use client";

import { LuRepeat, LuRepeat1 } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function RepeatButton() {
  const { repeat, toggleRepeat } = usePlayer();

  return (
    <Button title="반복" onClick={toggleRepeat}>
      {repeat === "one" ? (
        <LuRepeat1 size={18} className="text-pink transition-colors" />
      ) : (
        <LuRepeat
          size={18}
          className={`transition-colors ${repeat === "all" ? "text-pink" : "text-white opacity-70"}`}
        />
      )}
    </Button>
  );
}
