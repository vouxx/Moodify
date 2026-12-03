"use client";

import { useEffect } from "react";
import { usePlayer } from "@/lib/playerContext";
import { useToast } from "@/components/common/Toast";

/** 재생 실패(SDK 초기화/계정/인증 오류, play 요청 실패)를 토스트로 알린다 */
export default function PlayerErrorToast() {
  const { playerError, clearPlayerError } = usePlayer();
  const { showToast } = useToast();

  useEffect(() => {
    if (!playerError) return;
    showToast(playerError);
    // 같은 오류가 다시 발생해도 토스트가 뜨도록 비워 둔다
    clearPlayerError();
  }, [playerError, showToast, clearPlayerError]);

  return null;
}
