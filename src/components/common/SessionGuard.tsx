"use client";

import { useEffect, useRef } from "react";
import { signIn, useSession } from "next-auth/react";

/** 토큰 갱신에 실패한 세션이면 Spotify 재로그인으로 보낸다 (1회만) */
export default function SessionGuard() {
  const { data: session } = useSession();
  const triggeredRef = useRef(false);
  // 세션 타입 파일과 무관하게 동작하도록 방어적으로 접근
  const sessionError = (session as { error?: string } | null)?.error;

  useEffect(() => {
    if (sessionError !== "RefreshAccessTokenError" || triggeredRef.current) return;
    triggeredRef.current = true;
    signIn("spotify");
  }, [sessionError]);

  return null;
}
