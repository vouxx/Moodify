"use client";

import { AiFillStepBackward } from "react-icons/ai";
import Button from "@/components/button/common/Button";
import { usePlayer } from "@/lib/playerContext";

export default function BackwardButton() {
  const { prev } = usePlayer();

  return (
    <Button title="이전곡" onClick={prev}>
      <AiFillStepBackward size="22" className="svgIcon" />
    </Button>
  );
}
