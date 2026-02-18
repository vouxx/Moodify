"use client";

import type { SpotifyTrack } from "@/lib/spotify";
import { formatDuration } from "@/lib/spotify";
import { usePlayer } from "@/lib/playerContext";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import { IoClose } from "react-icons/io5";

interface Props {
  tracks: SpotifyTrack[];
}

interface ArtistCount {
  id: string;
  name: string;
  count: number;
}

export default function PlaylistAnalysis({ tracks }: Props) {
  const { setRightPanelTab } = usePlayer();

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
    // 1곡 아티스트가 전체의 50% 이상
    if (topRatio >= 50) return `${topArtistName}에 진심인 리스트네!`;
    // 아티스트 3명 이하
    if (uniqueArtists <= 3) return `${topArtistName} 위주로 꽉 채운 리스트!`;
    // 짧은 플리
    if (tracks.length <= 5) return "짧지만 임팩트 있는 플레이리스트야.";
    // 긴 플리 (2시간 이상)
    if (totalMs >= 7200000) return "대장정 플레이리스트! 한번 틀면 오래 가겠는데?";
    // 평균 곡 길이가 5분 이상
    if (avgMin >= 5) return "곡 하나하나가 긴 편이야. 깊이 있는 감상용이네.";
    // 평균 곡 길이가 2분 이하
    if (avgMin <= 2) return "짧고 강렬한 곡들로 채웠네!";
    // 앨범 수 == 트랙 수 (모두 다른 앨범)
    if (uniqueAlbums === tracks.length) return "앨범마다 한 곡씩, 탐험가 스타일이야.";
    // 아티스트 20명 이상
    if (uniqueArtists >= 20) return "장르 불문 컬렉터! 폭넓은 취향이야.";
    // 아티스트 15명 이상
    if (uniqueArtists >= 15) return "다양한 아티스트를 균형 있게 담았네.";
    // 기본
    return `${topArtistName} 중심으로 잘 큐레이션한 리스트야.`;
  })();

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
