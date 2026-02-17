"use client";

import { AiFillStepForward } from "react-icons/ai";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function FowardButton() {
  const { next } = usePlayer();

  return (
    <Button title="다음곡" onClick={next}>
      <AiFillStepForward size="22" className="svgIcon" />
    </Button>
  );
}
