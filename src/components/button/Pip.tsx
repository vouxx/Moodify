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
        width: 320,
        height: 180,
      });
      pipWindowRef.current = pipWindow;
      togglePip();

      // PIP 창 스타일
      const style = pipWindow.document.createElement("style");
      style.textContent = `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          background: #181818; color: white; font-family: -apple-system, sans-serif;
          display: flex; align-items: center; height: 100vh; padding: 12px;
          user-select: none; overflow: hidden;
        }
        .container { display: flex; align-items: center; gap: 12px; width: 100%; }
        .art {
          width: 56px; height: 56px; border-radius: 6px; flex-shrink: 0;
          background: #282828; overflow: hidden;
        }
        .art img { width: 100%; height: 100%; object-fit: cover; }
        .info { flex: 1; min-width: 0; }
        .title { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .artist { font-size: 11px; color: #b3b3b3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
        .controls { display: flex; align-items: center; gap: 4px; margin-top: 6px; }
        .controls button {
          background: none; border: none; color: white; cursor: pointer;
          width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
          border-radius: 50%; opacity: 0.8; font-size: 18px;
        }
        .controls button:hover { opacity: 1; background: rgba(255,255,255,0.1); }
        .controls .play-btn {
          background: white; color: black; width: 32px; height: 32px; opacity: 1;
        }
        .controls .play-btn:hover { transform: scale(1.05); background: white; }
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
      <div class="info">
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
          isPip ? "text-green opacity-100" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
