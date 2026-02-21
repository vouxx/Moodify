"use client";

import { useEffect, useState } from "react";
import { clientCooldownRemaining } from "@/lib/cooldown";

export default function CooldownBanner() {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const r = clientCooldownRemaining();
      setRemaining(r);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (remaining <= 0) return null;

  const seconds = Math.ceil(remaining / 1000);

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[200] px-4 py-2 rounded-xl bg-red-900/80 backdrop-blur-sm border border-red-500/30 text-sm text-white animate-fade-in">
      Spotify API 한도 초과 · {seconds}초 후 다시 시도합니다
    </div>
  );
}
