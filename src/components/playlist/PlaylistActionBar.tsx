"use client";

import { FaPlay } from "react-icons/fa";
import { IoMdShuffle } from "react-icons/io";

interface Props {
  onPlayAll: () => void;
  onShuffle: () => void;
}

export default function PlaylistActionBar({ onPlayAll, onShuffle }: Props) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <button
        onClick={onPlayAll}
        className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <FaPlay className="text-black text-lg ml-0.5" />
      </button>

      <button
        onClick={onShuffle}
        className="text-lightgray hover:text-white transition-colors cursor-pointer"
      >
        <IoMdShuffle size={28} />
      </button>
    </div>
  );
}
