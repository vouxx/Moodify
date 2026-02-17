"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { ListeningRoom } from "@/types/room";

const POLL_INTERVAL = 5000; // 5초

export function useListeningRoom(code: string | null) {
  const [room, setRoom] = useState<ListeningRoom | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchRoom = useCallback(async () => {
    if (!code) return;

    try {
      const res = await fetch(`/api/rooms/${code}`);
      if (res.ok) {
        const data = await res.json();
        setRoom(data.room);
        setError(null);
      } else if (res.status === 404) {
        setError("방을 찾을 수 없습니다");
        setRoom(null);
      }
    } catch {
      setError("연결 오류");
    }
  }, [code]);

  // 초기 로드
  useEffect(() => {
    if (!code) return;
    setLoading(true);
    fetchRoom().finally(() => setLoading(false));
  }, [code, fetchRoom]);

  // 폴링
  useEffect(() => {
    if (!code) return;

    intervalRef.current = setInterval(fetchRoom, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [code, fetchRoom]);

  const syncState = useCallback(
    async (currentTrack: ListeningRoom["currentTrack"]) => {
      if (!code) return;
      try {
        await fetch(`/api/rooms/${code}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentTrack }),
        });
      } catch {}
    },
    [code]
  );

  const joinRoom = useCallback(async (roomCode: string) => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}/join`, { method: "POST" });
      if (res.ok) {
        return true;
      }
      const data = await res.json();
      setError(data.error || "참여 실패");
      return false;
    } catch {
      setError("참여 실패");
      return false;
    }
  }, []);

  const closeRoom = useCallback(async () => {
    if (!code) return;
    try {
      await fetch(`/api/rooms/${code}`, { method: "DELETE" });
      setRoom(null);
    } catch {}
  }, [code]);

  return { room, loading, error, syncState, joinRoom, closeRoom, fetchRoom };
}
