"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export function useMoodyNickname(): string | undefined {
  const { data: session } = useSession();
  const [nickname, setNickname] = useState<string | undefined>();

  useEffect(() => {
    if (!session) return;
    fetch("/api/user/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setNickname(data?.preferences?.moodyProfile?.nickname || undefined);
      })
      .catch(() => {});
  }, [session]);

  return nickname;
}
