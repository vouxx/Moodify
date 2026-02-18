"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MdAdd } from "react-icons/md";
import MoodyAvatar from "@/components/common/MoodyAvatar";

export default function BlendPage() {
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
        <MoodyAvatar size="lg" className="mb-4 mx-auto" />
        <h1 className="text-2xl font-bold mb-2">취향 블렌드</h1>
        <p className="text-lightgray">로그인하면 친구랑 음악 취향을 비교할 수 있어!</p>
      </div>
    );
  }

  const handleCreate = async () => {
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/blend", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        router.push(`/blend/${data.code}`);
      } else {
        setError("블렌드 생성에 실패했습니다");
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
    const code = joinCode.trim().toUpperCase();
    try {
      // 먼저 존재 여부 확인
      const checkRes = await fetch(`/api/blend/${code}`);
      if (!checkRes.ok) {
        setError("블렌드를 찾을 수 없습니다");
        setJoining(false);
        return;
      }

      // 참여 (PUT)
      const res = await fetch(`/api/blend/${code}`, { method: "PUT" });
      if (res.ok) {
        router.push(`/blend/${code}`);
      } else {
        const data = await res.json();
        if (data.error === "Cannot blend with yourself") {
          setError("자신과는 블렌드할 수 없어요");
        } else if (data.error === "Already completed") {
          router.push(`/blend/${code}`);
        } else {
          setError(data.error || "참여 실패");
        }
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
        <MoodyAvatar size="lg" className="mb-4 mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-bold mb-1">취향 블렌드</h1>
        <p className="text-sm text-lightgray">
          친구랑 음악 취향이 얼마나 비슷한지 알아볼까?
        </p>
      </div>

      {/* 블렌드 만들기 */}
      <div className="bg-lineblack rounded-lg p-5 mb-4">
        <h2 className="font-semibold mb-2">새 블렌드 만들기</h2>
        <p className="text-xs text-lightgray mb-4">
          코드를 만들어서 친구에게 공유해봐!
        </p>
        <button
          onClick={handleCreate}
          disabled={creating}
          className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-accent text-white rounded-full font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <MdAdd size={20} />
          {creating ? "생성 중..." : "블렌드 만들기"}
        </button>
      </div>

      {/* 코드로 참여 */}
      <div className="bg-lineblack rounded-lg p-5">
        <h2 className="font-semibold mb-2">코드로 참여</h2>
        <p className="text-xs text-lightgray mb-4">
          친구가 보내준 6자리 코드를 입력해봐
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            placeholder="코드 입력"
            maxLength={6}
            className="flex-1 px-4 py-3 bg-border rounded-full text-sm text-center tracking-[0.3em] font-mono text-white placeholder:text-lightgray placeholder:tracking-normal outline-none uppercase"
          />
          <button
            onClick={handleJoin}
            disabled={joinCode.length < 6 || joining}
            className={`px-5 py-3 rounded-full text-sm font-semibold transition-all ${
              joinCode.length === 6 && !joining
                ? "bg-accent text-white hover:scale-105"
                : "bg-border text-lightgray cursor-not-allowed"
            }`}
          >
            {joining ? "참여 중..." : "참여"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
}
