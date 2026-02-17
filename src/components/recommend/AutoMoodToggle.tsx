"use client";

import { MdAutoAwesome } from "react-icons/md";

interface Props {
  enabled: boolean;
  onToggle: () => void;
  reason?: string;
}

export default function AutoMoodToggle({ enabled, onToggle, reason }: Props) {
  return (
    <div className="mb-4">
      <button
        onClick={onToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
          enabled
            ? "bg-accent text-white shadow-sm shadow-black/5"
            : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
        }`}
      >
        <MdAutoAwesome size={16} />
        자동 추천 모드
      </button>
      {enabled && reason && (
        <p className="mt-2 text-xs text-lightgray/80 pl-1">
          {reason}
        </p>
      )}
    </div>
  );
}
