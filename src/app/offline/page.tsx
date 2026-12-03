"use client";

import MoodyAvatar from "@/components/common/MoodyAvatar";

export default function OfflinePage() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
      <MoodyAvatar size="xl" className="mb-6 mx-auto" />
      <h1 className="text-2xl font-bold mb-2">오프라인이야...</h1>
      <p className="text-lightgray text-sm mb-4">
        인터넷 연결이 끊겼어. 다시 연결되면 음악 듣자!
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:scale-105 transition-transform"
      >
        다시 시도
      </button>
    </div>
  );
}
