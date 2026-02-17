'use client'
import { useEffect, useState, useCallback } from "react"
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { usePlayer } from "@/lib/playerContext";
import Button from "./common/Button";

export default function Like() {
  const { currentTrack } = usePlayer();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const trackId = currentTrack?.id;

  useEffect(() => {
    if (!trackId) {
      setSaved(false);
      return;
    }

    fetch(`/api/tracks/like?id=${trackId}`)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (data) setSaved(data.saved); })
      .catch(() => {});
  }, [trackId]);

  const toggle = useCallback(async () => {
    if (!trackId || loading) return;
    setLoading(true);

    const method = saved ? "DELETE" : "PUT";
    try {
      const res = await fetch("/api/tracks/like", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: trackId }),
      });
      if (res.ok) setSaved(!saved);
    } catch {}
    setLoading(false);
  }, [trackId, saved, loading]);

  return (
    <Button onClick={toggle}>
      {saved
        ? <AiFillHeart size='20' className='text-pink' />
        : <AiOutlineHeart size='20' className='svgIcon' />
      }
    </Button>
  )
}
