"use client";

import { useEffect } from "react";
import MoodyAvatar from "@/components/common/MoodyAvatar";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App] Render error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <MoodyAvatar size="xl" className="mb-6 mx-auto" />
      <h1 className="text-2xl font-bold mb-2">앗, 뭔가 잘못됐어...</h1>
      <p className="text-lightgray text-sm mb-4">
        화면을 불러오다가 문제가 생겼어. 다시 시도해볼까?
      </p>
      <button
        onClick={reset}
        className="px-6 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:scale-105 transition-transform"
      >
        다시 시도
      </button>
    </div>
  );
}
