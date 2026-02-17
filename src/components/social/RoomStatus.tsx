"use client";

import { MdPerson } from "react-icons/md";
import type { ListeningRoom } from "@/types/room";

export default function RoomStatus({ room }: { room: ListeningRoom }) {
  return (
    <div className="bg-[#282828] rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">참여자 ({room.participants.length}/8)</h3>
        <div className="flex items-center gap-1 text-xs text-green">
          <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
          실시간
        </div>
      </div>
      <div className="space-y-2">
        {room.participants.map((p) => (
          <div key={p.spotifyId} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#535353] flex items-center justify-center">
              <MdPerson size={16} />
            </div>
            <span className="text-sm">
              {p.name}
              {p.spotifyId === room.hostSpotifyId && (
                <span className="ml-1 text-xs text-green">(호스트)</span>
              )}
            </span>
          </div>
        ))}
      </div>

      {room.currentTrack && (
        <div className="mt-4 pt-3 border-t border-[#3a3a3a]">
          <p className="text-xs text-lightgray mb-1">현재 재생 중</p>
          <p className="text-sm font-medium truncate">{room.currentTrack.name}</p>
          <p className="text-xs text-lightgray truncate">{room.currentTrack.artist}</p>
        </div>
      )}
    </div>
  );
}
