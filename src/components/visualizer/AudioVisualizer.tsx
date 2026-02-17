"use client";

import { useRef, useEffect, useCallback } from "react";

interface Props {
  isPlaying: boolean;
  tempo?: number;
  energy?: number;
  color?: string | null;
  lineCount?: number;
  className?: string;
}

export default function AudioVisualizer({
  isPlaying,
  tempo = 120,
  energy = 0.5,
  color,
  lineCount = 8,
  className = "",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bps = tempo / 60;
    const t = timeRef.current;
    const amp = h * 0.04 * Math.min(energy * 1.8, 1);

    const r = color ? parseInt(color.split(",")[0]) : 30;
    const g = color ? parseInt(color.split(",")[1]) : 215;
    const b = color ? parseInt(color.split(",")[2]) : 96;

    for (let line = 0; line < lineCount; line++) {
      const progress = line / (lineCount - 1);
      const yBase = h * (0.25 + progress * 0.5);
      const lineAmp = amp * (1 - Math.abs(progress - 0.5) * 1.6);
      const opacity = 0.03 + (1 - Math.abs(progress - 0.5) * 2) * 0.12;
      const speed = bps * (0.6 + line * 0.08);

      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const xNorm = x / w;
        const envelope = Math.sin(xNorm * Math.PI);
        const wave = Math.sin(xNorm * 3 * Math.PI + t * speed + line * 0.9)
                   + Math.sin(xNorm * 5 * Math.PI - t * speed * 0.4 + line * 1.7) * 0.4;
        const y = yBase + wave * lineAmp * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, [tempo, energy, color, lineCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(animRef.current);
      return;
    }

    let lastTime = performance.now();
    const animate = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      timeRef.current += dt;
      draw();
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animRef.current);
  }, [isPlaying, draw]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
    />
  );
}
