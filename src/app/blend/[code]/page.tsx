"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import LoginRequired from "@/components/common/LoginRequired";
import BlendComparison from "@/components/blend/BlendComparison";
import type { BlendResult } from "@/types/blend";
import { IoCopy, IoCheckmark } from "react-icons/io5";

interface BlendData {
  code: string;
  userA: { name: string; spotifyId: string };
  userB: { name: string; spotifyId: string } | null;
  result: BlendResult | null;
  isOwner: boolean;
}

export default function BlendCodePage() {
  const { code } = useParams<{ code: string }>();
  const { status } = useSession();
  const [data, setData] = useState<BlendData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchBlend = useCallback(() => {
    fetch(`/api/blend/${code}`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        if (d) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [code]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchBlend();
  }, [status, fetchBlend]);

  // 대기 중일 때 5초마다 폴링
  useEffect(() => {
    if (!data || data.result || !data.isOwner) return;
    const interval = setInterval(fetchBlend, 5000);
    return () => clearInterval(interval);
  }, [data, fetchBlend]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (status === "unauthenticated") return <LoginRequired message="블렌드를 보려면 Spotify 로그인이 필요해" />;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <MoodyAvatar size="lg" className="mb-4 mx-auto" />
        <h1 className="text-xl font-bold mb-2">블렌드를 찾을 수 없어요</h1>
        <p className="text-lightgray text-sm">코드를 확인해주세요</p>
      </div>
    );
  }

  // 결과가 있으면 표시
  if (data.result) {
    return (
      <div className="pb-4 max-w-md mx-auto">
        <div className="text-center mb-6">
          <MoodyAvatar size="lg" className="mb-4 mx-auto" />
          <h1 className="text-xl font-bold mb-1">
            {data.userA.name} & {data.userB?.name}
          </h1>
          <p className="text-sm text-lightgray">취향 블렌드 결과</p>
        </div>

        <div className="bg-lineblack rounded-xl p-6">
          <BlendComparison
            result={data.result}
            nameA={data.userA.name}
            nameB={data.userB?.name ?? ""}
          />
        </div>
      </div>
    );
  }

  // 대기 중 (오너 화면)
  return (
    <div className="pb-4 max-w-md mx-auto text-center">
      <MoodyAvatar size="lg" className="mb-4 mx-auto" />
      <h1 className="text-xl font-bold mb-2">친구를 기다리는 중...</h1>
      <p className="text-sm text-lightgray mb-6">
        아래 코드를 친구에게 보내줘!
      </p>

      {/* 코드 표시 */}
      <div className="bg-lineblack rounded-xl p-6 mb-4">
        <p className="text-4xl font-bold tracking-[0.3em] font-mono text-white mb-3">
          {data.code}
        </p>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 mx-auto px-4 py-2 rounded-full text-sm bg-white/10 hover:bg-white/15 text-white/70 hover:text-white transition-all"
        >
          {copied ? <IoCheckmark size={16} /> : <IoCopy size={16} />}
          {copied ? "복사됨!" : "코드 복사"}
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 text-sm text-white/30">
        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        5초마다 확인하는 중
      </div>
    </div>
  );
}
