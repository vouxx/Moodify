"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { fetchPreferences } from "@/lib/prefetch";

export function useMoodyNickname(): string | undefined {
  const { data: session } = useSession();
  const [nickname, setNickname] = useState<string | undefined>();

  useEffect(() => {
    if (!session) return;
    // 공유 캐시 사용 — 같은 화면의 다른 컴포넌트와 요청을 합친다
    fetchPreferences()
      .then((data: any) => {
        setNickname(data?.preferences?.moodyProfile?.nickname || undefined);
      })
      .catch(() => {});
  }, [session]);

  return nickname;
}
