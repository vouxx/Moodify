"use client";

import { LuSkipBack } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function BackwardButton() {
  const { prev } = usePlayer();

  return (
    <Button title="이전곡" onClick={prev}>
      <LuSkipBack size={18} className="text-white opacity-70" />
    </Button>
  );
}
