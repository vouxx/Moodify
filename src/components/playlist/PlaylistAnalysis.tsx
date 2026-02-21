"use client";

import { useEffect, useState, useRef } from "react";
import type { SpotifyTrack } from "@/lib/spotify";
import { formatDuration } from "@/lib/spotify";
import { usePlayer } from "@/lib/playerContext";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import { IoClose } from "react-icons/io5";
import type { IconType } from "react-icons";
import { LuZap, LuLeaf, LuSmile, LuCloudRain, LuHeart, LuSparkles, LuCloudMoon, LuMusic, LuFilm, LuDisc3 } from "react-icons/lu";

interface Props {
  tracks: SpotifyTrack[];
}

interface ArtistCount {
  id: string;
  name: string;
  count: number;
}

interface MoodItem {
  mood: string;
  label: string;
  count: number;
}

const MOOD_ICONS: Record<string, IconType> = {
  energetic: LuZap,
  calm: LuLeaf,
  happy: LuSmile,
  sad: LuCloudRain,
  romantic: LuHeart,
  dreamy: LuSparkles,
  dark: LuCloudMoon,
  groovy: LuMusic,
  epic: LuFilm,
  nostalgic: LuDisc3,
};

function getMoodComment(topMood: string, topLabel: string, count: number, total: number): string {
  const pct = Math.round((count / total) * 100);
  if (pct >= 60) return `완전 ${topLabel} 무드로 가득 찬 플리네!`;
  if (pct >= 40) return `${topLabel} 분위기가 주도하는 플리야.`;
  return `${topLabel} 무드를 중심으로 다양한 색깔이 섞여 있어.`;
}

export default function PlaylistAnalysis({ tracks }: Props) {
  const { setRightPanelTab } = usePlayer();
  const [moodData, setMoodData] = useState<MoodItem[] | null>(null);
  const [moodLoading, setMoodLoading] = useState(false);
  const fetchedRef = useRef(false);

  const artistMap = new Map<string, ArtistCount>();
  for (const track of tracks) {
    for (const artist of track.artists) {
      const existing = artistMap.get(artist.id);
      if (existing) {
        existing.count++;
      } else {
        artistMap.set(artist.id, { id: artist.id, name: artist.name, count: 1 });
      }
    }
  }
  const topArtists = Array.from(artistMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxCount = topArtists[0]?.count ?? 1;

  const totalMs = tracks.reduce((sum, t) => sum + t.duration_ms, 0);
  const avgMs = Math.round(totalMs / tracks.length);
  const uniqueArtists = artistMap.size;
  const uniqueAlbums = new Set(tracks.map((t) => t.album.id)).size;

  const topArtistName = topArtists[0]?.name ?? "";
  const topRatio = topArtists[0] ? Math.round((topArtists[0].count / tracks.length) * 100) : 0;
  const avgMin = Math.round(avgMs / 60000);

  const moodyComment = (() => {
    if (topRatio >= 50) return `${topArtistName}에 진심인 리스트네!`;
    if (uniqueArtists <= 3) return `${topArtistName} 위주로 꽉 채운 리스트!`;
    if (tracks.length <= 5) return "짧지만 임팩트 있는 플레이리스트야.";
    if (totalMs >= 7200000) return "대장정 플레이리스트! 한번 틀면 오래 가겠는데?";
    if (avgMin >= 5) return "곡 하나하나가 긴 편이야. 깊이 있는 감상용이네.";
    if (avgMin <= 2) return "짧고 강렬한 곡들로 채웠네!";
    if (uniqueAlbums === tracks.length) return "앨범마다 한 곡씩, 탐험가 스타일이야.";
    if (uniqueArtists >= 20) return "장르 불문 컬렉터! 폭넓은 취향이야.";
    if (uniqueArtists >= 15) return "다양한 아티스트를 균형 있게 담았네.";
    return `${topArtistName} 중심으로 잘 큐레이션한 리스트야.`;
  })();

  // 무드 데이터 fetch
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const uniqueArtistList = Array.from(artistMap.values()).map((a) => ({
      id: a.id,
      name: a.name,
    }));
    if (uniqueArtistList.length === 0) return;

    setMoodLoading(true);
    fetch("/api/playlist-mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ artists: uniqueArtistList }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.moodDistribution) setMoodData(data.moodDistribution);
      })
      .catch(() => {})
      .finally(() => setMoodLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moodTotal = moodData?.reduce((sum, m) => sum + m.count, 0) ?? 0;
  const topMoodItem = moodData?.[0];

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto scrollbar-none">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <MoodyAvatar size="sm" animate={false} />
          <div>
            <p className="text-sm font-bold">Moody의 분석</p>
          </div>
        </div>
        <button
          onClick={() => setRightPanelTab("queue")}
          className="text-lightgray hover:text-white transition-colors cursor-pointer"
        >
          <IoClose size={20} />
        </button>
      </div>

      <div className="px-4 py-4 space-y-5">
        {/* Moody 코멘트 */}
        <div className="p-3 rounded-xl bg-pink/10 border border-pink/20">
          <p className="text-sm text-pink font-medium">&quot;{moodyComment}&quot;</p>
        </div>

        {/* 숫자 요약 */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2.5 rounded-xl bg-lineblack">
            <p className="text-lg font-bold">{tracks.length}</p>
            <p className="text-[10px] text-lightgray">곡</p>
          </div>
          <div className="text-center p-2.5 rounded-xl bg-lineblack">
            <p className="text-lg font-bold">{uniqueArtists}</p>
            <p className="text-[10px] text-lightgray">아티스트</p>
          </div>
          <div className="text-center p-2.5 rounded-xl bg-lineblack">
            <p className="text-lg font-bold">{uniqueAlbums}</p>
            <p className="text-[10px] text-lightgray">앨범</p>
          </div>
        </div>

        {/* 태그 */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[11px] text-lightgray bg-lineblack rounded-full px-3 py-1">
            평균 {formatDuration(avgMs)} / 곡
          </span>
          <span className="text-[11px] text-lightgray bg-lineblack rounded-full px-3 py-1">
            총 {formatDuration(totalMs)}
          </span>
        </div>

        {/* 무드 분포 */}
        {moodLoading && (
          <div>
            <p className="text-[10px] text-lightgray mb-2.5 uppercase tracking-wider font-medium">
              Mood
            </p>
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-lineblack animate-pulse" />
                  <div className="w-14 h-3 rounded bg-lineblack animate-pulse" />
                  <div className="flex-1 h-4 rounded-full bg-lineblack animate-pulse" />
                  <div className="w-8 h-3 rounded bg-lineblack animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {moodData && moodData.length > 0 && (
          <div>
            <p className="text-[10px] text-lightgray mb-1 uppercase tracking-wider font-medium">
              Mood
            </p>
            {topMoodItem && (
              <p className="text-[10px] text-lightgray/70 mb-2.5">
                {getMoodComment(topMoodItem.mood, topMoodItem.label, topMoodItem.count, moodTotal)}
              </p>
            )}
            <div className="space-y-2">
              {moodData.slice(0, 5).map((item) => {
                const Icon = MOOD_ICONS[item.mood] ?? LuMusic;
                const pct = moodTotal > 0 ? Math.round((item.count / moodTotal) * 100) : 0;
                return (
                  <div key={item.mood} className="flex items-center gap-2">
                    <Icon size={12} className="shrink-0 text-lightgray" />
                    <span className="text-[10px] text-lightgray w-12 truncate shrink-0">
                      {item.label}
                    </span>
                    <div className="flex-1 h-4 bg-lineblack rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pink rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-lightgray w-8 text-right shrink-0">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Top Artists */}
        {topArtists.length > 0 && (
          <div>
            <p className="text-[10px] text-lightgray mb-2.5 uppercase tracking-wider font-medium">
              Top Artists
            </p>
            <div className="space-y-2">
              {topArtists.map((artist, i) => (
                <div key={artist.id} className="flex items-center gap-2">
                  <span className="text-[11px] text-lightgray w-4 text-right shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-xs text-white w-20 truncate shrink-0">
                    {artist.name}
                  </span>
                  <div className="flex-1 h-3.5 bg-lineblack rounded-full overflow-hidden">
                    <div
                      className="h-full bg-pink/40 rounded-full"
                      style={{
                        width: `${Math.max((artist.count / maxCount) * 100, 8)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-lightgray w-7 text-right shrink-0">
                    {artist.count}곡
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
