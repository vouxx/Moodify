"use client";

import { useRef, useCallback, useEffect } from "react";
import { BsPip } from "react-icons/bs";
import { usePlayer } from "@/lib/playerContext";
import Button from "./common/Button";

export default function PipButton() {
  const { currentTrack, isPlaying, isPip, togglePlay, next, prev, togglePip } = usePlayer();
  const pipWindowRef = useRef<Window | null>(null);

  const openPip = useCallback(async () => {
    if (!("documentPictureInPicture" in window)) {
      alert("이 브라우저는 PIP를 지원하지 않습니다.");
      return;
    }

    try {
      // @ts-expect-error - Document PiP API
      const pipWindow: Window = await window.documentPictureInPicture.requestWindow({
        width: 280,
        height: 280,
      });
      pipWindowRef.current = pipWindow;
      togglePip();

      // PIP 창 스타일
      const style = pipWindow.document.createElement("style");
      style.textContent = `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          background: #000;
          color: white; font-family: 'Apple SD Gothic Neo', -apple-system, sans-serif;
          height: 100vh; user-select: none; overflow: hidden;
        }
        .container {
          position: relative; width: 100%; height: 100%;
        }
        .art {
          width: 100%; height: 100%; background: #12111a;
        }
        .art img { width: 100%; height: 100%; object-fit: cover; }
        .overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%, transparent 100%);
          display: flex; flex-direction: column; justify-content: flex-end; padding: 16px;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .container:hover .overlay { opacity: 1; }
        .title { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .artist { font-size: 11px; color: #a8a3b5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
        .controls { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; }
        .controls button {
          background: none; border: none; color: white; cursor: pointer;
          width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
          border-radius: 50%; opacity: 0.8; font-size: 18px; transition: all 0.2s;
        }
        .controls button:hover { opacity: 1; background: rgba(255,255,255,0.15); }
        .controls .play-btn {
          background: rgba(255,255,255,0.15); color: white; width: 36px; height: 36px; opacity: 1;
          border: 0.5px solid rgba(255,255,255,0.25);
          backdrop-filter: blur(10px);
        }
        .controls .play-btn:hover { transform: scale(1.05); background: rgba(255,255,255,0.25); }
      `;
      pipWindow.document.head.appendChild(style);

      pipWindow.document.body.innerHTML = "";
      const container = pipWindow.document.createElement("div");
      container.className = "container";
      container.id = "pip-root";
      pipWindow.document.body.appendChild(container);

      // PIP 창 닫힘 감지
      pipWindow.addEventListener("pagehide", () => {
        pipWindowRef.current = null;
        togglePip();
      });

      updatePipContent();
    } catch (e) {
      console.error("PIP failed:", e);
    }
  }, [togglePip]);

  const updatePipContent = useCallback(() => {
    const pipWindow = pipWindowRef.current;
    if (!pipWindow) return;

    const root = pipWindow.document.getElementById("pip-root");
    if (!root) return;

    const imageUrl = currentTrack?.album.images[0]?.url ?? "";
    const title = currentTrack?.name ?? "재생 중인 곡이 없습니다";
    const artist = currentTrack?.artists.map((a) => a.name).join(", ") ?? "";

    root.innerHTML = `
      <div class="art">${imageUrl ? `<img src="${imageUrl}" alt="" />` : ""}</div>
      <div class="overlay">
        <div class="title">${title}</div>
        <div class="artist">${artist}</div>
        <div class="controls">
          <button id="pip-prev">&#9198;</button>
          <button class="play-btn" id="pip-toggle">${isPlaying ? "&#9646;&#9646;" : "&#9654;"}</button>
          <button id="pip-next">&#9197;</button>
        </div>
      </div>
    `;

    pipWindow.document.getElementById("pip-prev")?.addEventListener("click", prev);
    pipWindow.document.getElementById("pip-toggle")?.addEventListener("click", togglePlay);
    pipWindow.document.getElementById("pip-next")?.addEventListener("click", next);
  }, [currentTrack, isPlaying, prev, togglePlay, next]);

  // PIP 내용 업데이트 (트랙/재생 상태 변경 시)
  useEffect(() => {
    if (isPip && pipWindowRef.current) {
      updatePipContent();
    }
  }, [isPip, currentTrack, isPlaying, updatePipContent]);

  const handleClick = () => {
    if (isPip && pipWindowRef.current) {
      pipWindowRef.current.close();
      pipWindowRef.current = null;
      togglePip();
    } else {
      openPip();
    }
  };

  return (
    <Button title="PIP 모드" onClick={handleClick}>
      <BsPip
        size="20"
        className={`mx-auto fill-current transition-colors ${
          isPip ? "text-accent opacity-100" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
