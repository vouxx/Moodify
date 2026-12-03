"use client";

import { useRef, useCallback, useEffect } from "react";
import { LuPictureInPicture2 } from "react-icons/lu";
import { usePlayer } from "@/lib/playerContext";
import Button from "./common/Button";

export default function PipButton() {
  const { currentTrack, isPlaying, isPip, togglePlay, next, prev, setPip } = usePlayer();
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
        setPip(false);
      });

      // 내용은 isPip 변경을 감지하는 아래 effect가 최신 상태로 그린다
      setPip(true);
    } catch (e) {
      console.error("PIP failed:", e);
    }
  }, [setPip]);

  const updatePipContent = useCallback(() => {
    const pipWindow = pipWindowRef.current;
    if (!pipWindow) return;

    const root = pipWindow.document.getElementById("pip-root");
    if (!root) return;

    const imageUrl = currentTrack?.album.images[0]?.url ?? "";
    const title = currentTrack?.name ?? "재생 중인 곡이 없습니다";
    const artist = currentTrack?.artists.map((a) => a.name).join(", ") ?? "";

    // 트랙 메타데이터를 HTML로 해석하지 않도록 DOM API + textContent로 구성
    const doc = pipWindow.document;
    const el = (tag: string, className?: string, text?: string) => {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const controlButton = (label: string, symbol: string, onClick: () => void, className?: string) => {
      const button = el("button", className, symbol);
      button.setAttribute("aria-label", label);
      button.addEventListener("click", onClick);
      return button;
    };

    const art = el("div", "art");
    if (imageUrl) {
      const img = doc.createElement("img");
      img.src = imageUrl;
      img.alt = "";
      art.appendChild(img);
    }

    const controls = el("div", "controls");
    controls.append(
      controlButton("이전 곡", "\u23EE", prev),
      controlButton(isPlaying ? "일시정지" : "재생", isPlaying ? "\u25AE\u25AE" : "\u25B6", togglePlay, "play-btn"),
      controlButton("다음 곡", "\u23ED", next),
    );

    const overlay = el("div", "overlay");
    overlay.append(el("div", "title", title), el("div", "artist", artist), controls);

    root.replaceChildren(art, overlay);
  }, [currentTrack, isPlaying, prev, togglePlay, next]);

  // PIP 내용 업데이트 (트랙/재생 상태 변경 시)
  useEffect(() => {
    if (isPip && pipWindowRef.current) {
      updatePipContent();
    }
  }, [isPip, currentTrack, isPlaying, updatePipContent]);

  const handleClick = () => {
    if (isPip && pipWindowRef.current) {
      // 닫힘 처리는 pagehide 리스너와 동일하게 명시적으로 false (토글 중복으로 상태가 뒤집히지 않도록)
      pipWindowRef.current.close();
      pipWindowRef.current = null;
      setPip(false);
    } else {
      openPip();
    }
  };

  return (
    <Button title="PIP 모드" onClick={handleClick}>
      <LuPictureInPicture2
        size={18}
        className={`transition-colors ${
          isPip ? "text-pink" : "text-white opacity-70"
        }`}
      />
    </Button>
  );
}
