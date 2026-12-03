"use client";

import { useEffect } from "react";
import "./globals.css";

// 루트 레이아웃 자체가 실패했을 때의 화면. 레이아웃(Provider 포함)을 대체하므로 html/body를 직접 렌더한다.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App] Global error:", error);
  }, [error]);

  return (
    <html lang="ko">
      <body className="text-white antialiased">
        <div className="fixed inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-2xl font-bold mb-2">앗, 뭔가 잘못됐어...</h1>
          <p className="text-lightgray text-sm mb-4">
            Moodify를 불러오다가 문제가 생겼어. 다시 시도해볼까?
          </p>
          <button
            onClick={reset}
            className="px-6 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:scale-105 transition-transform"
          >
            다시 시도
          </button>
        </div>
      </body>
    </html>
  );
}
