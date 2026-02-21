"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import { MdMusicNote, MdAccessTime, MdPerson, MdSentimentSatisfied } from "react-icons/md";

interface RecapData {
  trackCount: number;
  totalMinutes: number;
  topArtist: { name: string; image: string; count: number } | null;
  topMood: { mood: string; label: string; count: number } | null;
  newArtistCount: number;
  comment: string;
}

export default function WeeklyRecap() {
  const { data: session } = useSession();
  const [data, setData] = useState<RecapData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.accessToken) {
      setLoading(false);
      return;
    }

    fetch("/api/weekly-recap")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d && !d.error && d.trackCount > 0) setData(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.accessToken]);

  if (!session) return null;

  if (loading) {
    return (
      <div className="w-full max-w-xl animate-pulse">
        <div className="rounded-xl bg-lineblack p-4 space-y-3">
          <div className="h-4 bg-border rounded w-1/3" />
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-border rounded-lg" />
            ))}
          </div>
          <div className="h-3 bg-border rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="w-full max-w-xl">
      <div className="rounded-xl bg-lineblack border border-border/50 p-4 space-y-3">
        {/* 헤더 */}
        <div className="flex items-center gap-2">
          <MoodyAvatar size="sm" />
          <span className="text-sm font-semibold">이번 주의 기록</span>
        </div>

        {/* 2x2 그리드 */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard
            icon={<MdMusicNote size={16} className="text-accent" />}
            value={`${data.trackCount}곡`}
            label="들은 곡"
          />
          <StatCard
            icon={<MdAccessTime size={16} className="text-accent" />}
            value={`${data.totalMinutes}분`}
            label="감상 시간"
          />
          <StatCard
            icon={<MdPerson size={16} className="text-accent" />}
            value={data.topArtist?.name ?? "-"}
            label={data.topArtist ? `${data.topArtist.count}회 재생` : "탑 아티스트"}
          />
          <StatCard
            icon={<MdSentimentSatisfied size={16} className="text-accent" />}
            value={data.topMood?.label ?? "-"}
            label={data.topMood ? `${data.topMood.count}회 기록` : "탑 무드"}
          />
        </div>

        {/* Moody 코멘트 */}
        <p className="text-xs text-pink">{data.comment}</p>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-black/20 px-3 py-2.5">
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{value}</p>
        <p className="text-[10px] text-lightgray">{label}</p>
      </div>
    </div>
  );
}
