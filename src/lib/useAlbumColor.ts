"use client";

import { useState, useEffect, useRef } from "react";

const MAX_CACHE = 50;
const colorCache = new Map<string, string>();

export function useAlbumColor(imageUrl: string | null): string | null {
  const [color, setColor] = useState<string | null>(() =>
    imageUrl ? colorCache.get(imageUrl) ?? null : null
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!imageUrl) {
      setColor(null);
      return;
    }

    const cached = colorCache.get(imageUrl);
    if (cached) {
      setColor(cached);
      return;
    }

    // 곡을 빠르게 넘길 때 이전 이미지의 색이 나중에 덮어쓰지 않도록 취소 플래그 사용
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!canvasRef.current) {
        canvasRef.current = document.createElement("canvas");
      }
      const canvas = canvasRef.current;
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const result = `${r}, ${g}, ${b}`;

      // 캐시 크기 제한
      if (colorCache.size >= MAX_CACHE) {
        const firstKey = colorCache.keys().next().value;
        if (firstKey) colorCache.delete(firstKey);
      }
      colorCache.set(imageUrl, result);
      if (!cancelled) setColor(result);
    };
    img.onerror = () => { if (!cancelled) setColor(null); };
    img.src = imageUrl;
    return () => { cancelled = true; };
  }, [imageUrl]);

  return color;
}
