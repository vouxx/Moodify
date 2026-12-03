"use client";

import { signIn } from "next-auth/react";
import MoodyAvatar from "./MoodyAvatar";

/** 로그인이 필요한 페이지에 비로그인(게스트) 상태로 들어왔을 때의 안내 */
export default function LoginRequired({ message = "이 페이지는 Spotify 로그인이 필요해" }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <MoodyAvatar size="lg" className="mb-4 mx-auto" />
      <p className="text-lightgray mb-5">{message}</p>
      <button
        onClick={() => signIn("spotify", { callbackUrl: window.location.pathname })}
        className="px-8 py-3 rounded-full font-semibold text-sm text-white bg-accent hover:bg-accent-hover transition-all hover:scale-105"
      >
        Spotify 로그인
      </button>
    </div>
  );
}
