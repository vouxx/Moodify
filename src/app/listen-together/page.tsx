"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MdPeople, MdAdd } from "react-icons/md";

export default function ListenTogetherPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <MdPeople size={48} className="text-lightgray mb-4" />
        <h1 className="text-2xl font-bold mb-2">같이 듣기</h1>
        <p className="text-lightgray">로그인 후 친구와 함께 음악을 들어보세요</p>
      </div>
    );
  }

  const handleCreate = async () => {
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        router.push(`/listen-together/${data.code}`);
      } else {
        setError("방 생성에 실패했습니다");
      }
    } catch {
      setError("오류가 발생했습니다");
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setJoining(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${joinCode.trim().toUpperCase()}/join`, {
        method: "POST",
      });
      if (res.ok) {
        router.push(`/listen-together/${joinCode.trim().toUpperCase()}`);
      } else {
        const data = await res.json();
        setError(data.error === "Room not found" ? "방을 찾을 수 없습니다" : data.error || "참여 실패");
      }
    } catch {
      setError("오류가 발생했습니다");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="pb-4 max-w-md mx-auto">
      <div className="text-center mb-8">
        <MdPeople size={48} className="text-green mx-auto mb-3" />
        <h1 className="text-xl sm:text-2xl font-bold mb-1">같이 듣기</h1>
        <p className="text-xs sm:text-sm text-lightgray">
          방을 만들거나 코드를 입력해서 참여하세요
        </p>
      </div>

      {/* 방 만들기 */}
      <div className="bg-[#282828] rounded-lg p-5 mb-4">
        <h2 className="font-semibold mb-2">새 방 만들기</h2>
        <p className="text-xs text-lightgray mb-4">
          방을 만들고 친구에게 코드를 공유하세요
        </p>
        <button
          onClick={handleCreate}
          disabled={creating}
          className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-green text-black rounded-full font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <MdAdd size={20} />
          {creating ? "생성 중..." : "방 만들기"}
        </button>
      </div>

      {/* 코드로 참여 */}
      <div className="bg-[#282828] rounded-lg p-5">
        <h2 className="font-semibold mb-2">코드로 참여</h2>
        <p className="text-xs text-lightgray mb-4">
          호스트가 공유한 6자리 코드를 입력하세요
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            placeholder="코드 입력"
            maxLength={6}
            className="flex-1 px-4 py-3 bg-[#3a3a3a] rounded-full text-sm text-center tracking-[0.3em] font-mono text-white placeholder:text-lightgray placeholder:tracking-normal outline-none uppercase"
          />
          <button
            onClick={handleJoin}
            disabled={joinCode.length < 6 || joining}
            className={`px-5 py-3 rounded-full text-sm font-semibold transition-all ${
              joinCode.length === 6 && !joining
                ? "bg-white text-black hover:scale-105"
                : "bg-[#3a3a3a] text-lightgray cursor-not-allowed"
            }`}
          >
            {joining ? "참여 중..." : "참여"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-[#3a1a1a] border border-[#5a2a2a] text-sm text-[#ff6b6b] text-center">
          {error}
        </div>
      )}
    </div>
  );
}
