"use client";

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
  type MouseEvent,
} from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

interface Props {
  children: ReactNode;
  className?: string;
}

export default function Carousel({ children, className = "" }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateArrows();
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    el.addEventListener("scroll", updateArrows, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateArrows);
    };
  }, [updateArrows, children]);

  const scroll = useCallback((dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.7;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }, []);

  // --- drag ---
  const onMouseDown = useCallback((e: MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    el.style.cursor = "grabbing";
  }, []);

  const onMouseMove = useCallback((e: MouseEvent) => {
    const { isDown, startX, scrollLeft } = dragState.current;
    if (!isDown) return;
    const el = scrollRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - startX;
    if (Math.abs(walk) > 3) dragState.current.moved = true;
    el.scrollLeft = scrollLeft - walk;
  }, []);

  const onMouseUp = useCallback(() => {
    dragState.current.isDown = false;
    const el = scrollRef.current;
    if (el) el.style.cursor = "";
  }, []);

  const onClickCapture = useCallback((e: MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  }, []);

  const btnClass = `hidden md:flex w-5 flex-shrink-0 items-center justify-center
    rounded-lg border border-border bg-lineblack text-lightgray
    hover:bg-border hover:text-white transition-colors`;

  return (
    <div className={`flex items-stretch gap-1.5 ${className}`}>
      {/* 왼쪽 버튼 */}
      {canScrollLeft ? (
        <button onClick={() => scroll(-1)} className={btnClass} aria-label="이전">
          <MdChevronLeft size={20} />
        </button>
      ) : (
        <div className="hidden md:block w-5 flex-shrink-0" />
      )}

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0 min-w-0 flex-1"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onClickCapture={onClickCapture}
      >
        {children}
      </div>

      {/* 오른쪽 버튼 */}
      {canScrollRight ? (
        <button onClick={() => scroll(1)} className={btnClass} aria-label="다음">
          <MdChevronRight size={20} />
        </button>
      ) : (
        <div className="hidden md:block w-5 flex-shrink-0" />
      )}
    </div>
  );
}
