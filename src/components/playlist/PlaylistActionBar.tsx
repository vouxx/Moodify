"use client";

import { FaPlay, FaPause } from "react-icons/fa";
import { IoMdShuffle } from "react-icons/io";
import { IoAnalytics, IoTrashOutline } from "react-icons/io5";
import { usePlayer } from "@/lib/playerContext";
import type { SpotifyTrack } from "@/lib/spotify";

interface Props {
  onPlayAll: () => void;
  onShuffle: () => void;
  tracks?: SpotifyTrack[];
  onDelete?: () => void;
}

export default function PlaylistActionBar({ onPlayAll, onShuffle, tracks, onDelete }: Props) {
  const { rightPanelTab, setRightPanelTab, setAnalysisData, queue, currentIndex, isPlaying, togglePlay } = usePlayer();
  const isAnalysisOpen = rightPanelTab === "analysis";

  // 현재 재생 중인 곡이 이 플레이리스트 소속인지 확인
  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null;
  const isThisPlaying = isPlaying && !!currentTrack && !!tracks?.some((t) => t.id === currentTrack.id);

  const handleToggleAnalysis = () => {
    if (isAnalysisOpen) {
      setRightPanelTab("queue");
      setAnalysisData(null);
    } else if (tracks && tracks.length >= 3) {
      setAnalysisData(tracks);
      setRightPanelTab("analysis");
    }
  };

  return (
    <div className="flex items-center gap-4 mb-6">
      <button
        onClick={isThisPlaying ? togglePlay : onPlayAll}
        aria-label={isThisPlaying ? "일시정지" : "플레이리스트 재생"}
        className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        {isThisPlaying ? (
          <FaPause className="text-black text-lg" />
        ) : (
          <FaPlay className="text-black text-lg ml-0.5" />
        )}
      </button>

      <button
        onClick={onShuffle}
        aria-label="셔플 재생"
        className="text-lightgray hover:text-white transition-colors cursor-pointer"
      >
        <IoMdShuffle size={28} />
      </button>

      {tracks && tracks.length >= 3 && (
        <button
          onClick={handleToggleAnalysis}
          className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
            isAnalysisOpen
              ? "bg-pink/20 text-pink"
              : "bg-lineblack text-lightgray hover:text-white"
          }`}
        >
          <IoAnalytics size={14} />
          분석
        </button>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          className="ml-auto text-lightgray hover:text-red-400 transition-colors cursor-pointer"
          title="플레이리스트 삭제"
          aria-label="플레이리스트 삭제"
        >
          <IoTrashOutline size={22} />
        </button>
      )}
    </div>
  );
}
