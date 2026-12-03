"use client";

import { useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePlayer } from "@/lib/playerContext";
import { useListeningRoom } from "@/lib/useListeningRoom";
import { useToast } from "@/components/common/Toast";
import RoomStatus from "@/components/social/RoomStatus";
import Image from "next/image";
import Link from "next/link";
import { MdContentCopy, MdClose } from "react-icons/md";

export default function RoomPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const { currentTrack, isPlaying, progress } = usePlayer();
  const { room, loading, error, syncState, closeRoom } = useListeningRoom(code);
  const { showToast } = useToast();

  const isHost = room?.hostSpotifyId === session?.user?.id;

  // 호스트: 3초마다 상태 동기화
  // progress는 250ms마다 바뀌므로 interval의 의존성으로 두면 타이머가 매번 리셋되어 실행되지 않는다 → ref로 최신 값만 읽는다
  const latestRef = useRef({ currentTrack, isPlaying, progress, syncState });
  useEffect(() => {
    latestRef.current = { currentTrack, isPlaying, progress, syncState };
  });

  useEffect(() => {
    if (!isHost) return;

    const timer = setInterval(() => {
      const { currentTrack: track, isPlaying: playing, progress: position, syncState: sync } = latestRef.current;
      if (!track) return;
      sync({
        uri: track.uri,
        name: track.name,
        artist: track.artists.map((a) => a.name).join(", "),
        albumImage: track.album.images[0]?.url || "",
        position,
        isPlaying: playing,
        updatedAt: Date.now(),
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [isHost]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      showToast("코드가 복사되었습니다");
    } catch {
      showToast("복사 실패");
    }
  };

  const handleClose = async () => {
    await closeRoom();
    router.push("/listen-together");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-lightgray border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <p className="text-lg font-semibold mb-2">{error || "방을 찾을 수 없습니다"}</p>
        <Link href="/listen-together" className="text-sm text-pink hover:underline mt-2">
          돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-4 max-w-lg mx-auto">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">같이 듣기</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-mono tracking-[0.2em] text-pink">{code}</span>
            <button onClick={handleCopyCode} aria-label="방 코드 복사" className="text-lightgray hover:text-white transition-colors">
              <MdContentCopy size={14} />
            </button>
          </div>
        </div>
        {isHost && (
          <button
            onClick={handleClose}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-lightgray hover:text-white border border-border hover:border-accent/30 transition-all"
          >
            <MdClose size={14} />
            방 닫기
          </button>
        )}
      </div>

      {/* 현재 재생 중인 트랙 (큰 카드) */}
      {room.currentTrack ? (
        <div className="bg-lineblack rounded-lg p-5 mb-4 text-center">
          {room.currentTrack.albumImage && (
            <Image
              src={room.currentTrack.albumImage}
              alt=""
              width={180}
              height={180}
              className="rounded-lg mx-auto mb-4 shadow-lg"
            />
          )}
          <p className="font-semibold text-lg truncate">{room.currentTrack.name}</p>
          <p className="text-sm text-lightgray truncate">{room.currentTrack.artist}</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className={`w-2 h-2 rounded-full ${room.currentTrack.isPlaying ? "bg-pink animate-pulse" : "bg-lightgray"}`} />
            <span className="text-xs text-lightgray">
              {room.currentTrack.isPlaying ? "재생 중" : "일시정지"}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-lineblack rounded-lg p-8 mb-4 text-center">
          <p className="text-lightgray text-sm">
            {isHost ? "음악을 재생하면 참여자 화면에 표시됩니다" : "호스트가 음악을 재생하길 기다리는 중..."}
          </p>
        </div>
      )}

      {/* 참여자 목록 */}
      <RoomStatus room={room} />

      {/* 안내 */}
      <div className="mt-4 p-3 rounded-lg bg-lineblack border border-border text-xs text-lightgray">
        {isHost
          ? "재생 중인 곡 정보가 참여자 화면에 자동으로 표시됩니다. 이 코드를 친구에게 공유하세요!"
          : "호스트가 듣고 있는 곡이 5초마다 이 화면에 표시됩니다. 내 기기에서 함께 재생되지는 않아요."}
      </div>
    </div>
  );
}
