"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import MoodyAvatar from "./MoodyAvatar";

const GUEST_KEY = "moodify_guest";

export default function AppGate({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [guestMode, setGuestMode] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setGuestMode(localStorage.getItem(GUEST_KEY) === "true");
    setChecked(true);
  }, []);

  // 세션/게스트 체크 중 로딩
  if (!checked || status === "loading") {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-4">
        <MoodyAvatar size="lg" animate />
        <div className="w-6 h-6 border-2 border-pink/30 border-t-pink rounded-full animate-spin" />
      </div>
    );
  }

  // 로그인 됐거나 게스트 모드 → 앱 표시
  if (session || guestMode) return <>{children}</>;

  // 랜딩 화면
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 -z-10">
        <div className="landing-blob landing-blob-1" />
        <div className="landing-blob landing-blob-2" />
        <div className="landing-blob landing-blob-3" />
        <div className="landing-blob landing-blob-4" />
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="landing-enter-1">
          <MoodyAvatar size="xl" animate />
        </div>

        <div className="flex flex-col items-center gap-2 mt-2">
          <h1 className="landing-enter-2">
            <span className="text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent landing-gradient-text">
              Moodify
            </span>
          </h1>
          <p className="text-base text-lightgray leading-relaxed text-center landing-enter-3">
            안녕, 나는 <span className="text-pink font-semibold">Moody</span>야.<br />
            너를 위해 Spotify에서 딱 맞는 음악을 골라줄게.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 landing-enter-4">
          <button
            onClick={() => {
              localStorage.setItem(GUEST_KEY, "true");
              setGuestMode(true);
            }}
            className="px-12 py-3.5 rounded-full font-semibold text-lg text-pink transition-all duration-300 hover:scale-105 cursor-pointer backdrop-blur-xl border border-glass-border bg-surface shadow-[0_2px_20px_0_var(--color-glass-shadow),inset_0_0.5px_0_0_var(--color-glass-highlight)] hover:border-pink/40 hover:shadow-[0_4px_24px_0_rgba(201,114,130,0.15)] focus:outline-transparent"
          >
            시작하기
          </button>
          <button
            onClick={() => signIn("spotify", { callbackUrl: "/" })}
            className="text-sm text-lightgray/60 hover:text-lightgray transition-colors"
          >
            Spotify 계정으로 로그인
          </button>
        </div>
      </div>
    </div>
  );
}
