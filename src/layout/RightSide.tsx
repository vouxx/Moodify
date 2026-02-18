"use client";

import { usePlayer } from "@/lib/playerContext";
import NowPlayingQueue from "@/components/recommend/NowPlayingQueue";
import PlaylistAnalysis from "@/components/playlist/PlaylistAnalysis";

export default function RightSide() {
  const { queue, rightPanelTab, analysisData } = usePlayer();

  if (rightPanelTab === "analysis" && analysisData && analysisData.length >= 3) {
    return <PlaylistAnalysis tracks={analysisData} />;
  }

  return (
    <div className="w-full h-full flex flex-col pl-3 pr-0 py-4">
      {queue.length > 0 ? (
        <NowPlayingQueue />
      ) : (
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-sm text-lightgray text-center">
            추천받기를 눌러 재생 목록을 채워보세요
          </p>
        </div>
      )}
    </div>
  );
}
