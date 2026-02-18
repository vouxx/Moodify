"use client";

import { MdTune } from "react-icons/md";
import { useState, useRef, useEffect } from "react";

interface Props {
  value: number;
  onChange: (val: number) => void;
}

export default function CrossfadeSlider({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div className="relative flex items-center" ref={menuRef}>
      <button
        onClick={() => setOpen((s) => !s)}
        title="크로스페이드 설정"
        className={`mx-1.5 transition-all duration-300 ease-in-out opacity-70 hover:opacity-100 ${value > 0 ? "text-accent" : ""}`}
      >
        <MdTune size={20} />
      </button>

      {open && (
        <div className="absolute bottom-full mb-2 right-0 bg-surface backdrop-blur-2xl backdrop-saturate-[1.8] border border-border rounded-2xl p-4 shadow-lg shadow-black/10 z-50 w-48">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-lightgray">크로스페이드</span>
            <span className="text-xs text-white font-medium">
              {value === 0 ? "끄기" : `${value}초`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="input_range w-full"
          />
          <div className="flex justify-between text-[10px] text-lightgray mt-1">
            <span>끄기</span>
            <span>12초</span>
          </div>
        </div>
      )}
    </div>
  );
}
