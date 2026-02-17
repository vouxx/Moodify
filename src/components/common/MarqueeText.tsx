"use client";

import { useRef, useState, useEffect } from "react";

interface Props {
  children: React.ReactNode;
  className?: string;
  /** true: 항상 스크롤, false: hover 시에만 스크롤 */
  always?: boolean;
}

const PAD = 8; // marquee-container 좌우 패딩 합계 (4px × 2)

export default function MarqueeText({ children, className = "", always = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hovered, setHovered] = useState(false);

  // key prop으로 컨텐츠 변경 시 remount → 빈 deps로 마운트 1회만 실행
  useEffect(() => {
    const timer = setTimeout(() => {
      if (containerRef.current && measureRef.current) {
        const containerW = containerRef.current.getBoundingClientRect().width;
        const textW = measureRef.current.getBoundingClientRect().width;
        if (textW > containerW + 1) {
          setOverflow(true);
          setOffset(-(textW - containerW + PAD));
        }
      }
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const animating = overflow && (always || hovered);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => !always && setHovered(true)}
      onMouseLeave={() => !always && setHovered(false)}
      className={`relative ${overflow ? "marquee-container" : "truncate"} ${className}`}
      style={overflow ? {
        "--marquee-offset": `${offset}px`,
        "--marquee-duration": `${Math.max(6, Math.abs(offset) / 8)}s`,
      } as React.CSSProperties : undefined}
    >
      <span
        ref={measureRef}
        className="absolute invisible whitespace-nowrap pointer-events-none"
        aria-hidden
      >
        {children}
      </span>

      {overflow ? (
        <span className={`marquee-content${animating ? " marquee-active" : ""}`}>
          {children}
        </span>
      ) : (
        children
      )}
    </div>
  );
}
