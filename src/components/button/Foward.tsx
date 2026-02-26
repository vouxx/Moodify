"use client";

import { LuSkipForward } from "react-icons/lu";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function FowardButton() {
  const { next } = usePlayer();

  return (
    <Button title="다음곡" onClick={next}>
      <LuSkipForward size={18} className="text-white opacity-70" />
    </Button>
  );
}
