"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePlayer } from '@/lib/playerContext';
import NavigationMenu from '@/components/menu/NavigationMenu';
import LibraryMenu from '@/components/menu/LibraryMenu';

const MIN_WIDTH = 180;
const MAX_WIDTH = 400;
const COLLAPSE_THRESHOLD = 120;

export default function LeftSide() {
  const { leftSidebarCollapsed, leftSidebarWidth, setLeftSidebarWidth, toggleLeftSidebar } = usePlayer();
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setDragging(true);
    startXRef.current = e.clientX;
    startWidthRef.current = leftSidebarCollapsed ? 72 : leftSidebarWidth;
  }, [leftSidebarCollapsed, leftSidebarWidth]);

  useEffect(() => {
    if (!dragging) return;

    const onMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - startXRef.current;
      const newWidth = startWidthRef.current + delta;

      if (newWidth < COLLAPSE_THRESHOLD) {
        if (!leftSidebarCollapsed) toggleLeftSidebar();
      } else {
        if (leftSidebarCollapsed) toggleLeftSidebar();
        setLeftSidebarWidth(Math.min(Math.max(newWidth, MIN_WIDTH), MAX_WIDTH));
      }
    };

    const onMouseUp = () => setDragging(false);

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [dragging, leftSidebarCollapsed, toggleLeftSidebar, setLeftSidebarWidth]);

  const width = leftSidebarCollapsed ? 72 : leftSidebarWidth;

  // 키보드로 사이드바 너비 조절 (←/→)
  const onResizerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    // 전역 단축키(←/→ 탐색)로 전달되지 않도록
    e.stopPropagation();
    const step = e.key === 'ArrowRight' ? 16 : -16;
    if (leftSidebarCollapsed) {
      if (step > 0) toggleLeftSidebar();
      return;
    }
    const newWidth = leftSidebarWidth + step;
    if (newWidth < MIN_WIDTH) toggleLeftSidebar();
    else setLeftSidebarWidth(Math.min(newWidth, MAX_WIDTH));
  };

  return (
    <div className="relative h-full flex" style={{ width }}>
      <div className={`group/sidebar h-full glass-panel box-border flex flex-col flex-1 min-w-0 ${leftSidebarCollapsed ? '' : 'pl-3 pr-3 py-4'} ${dragging ? '' : 'transition-all duration-300'}`}>
        <NavigationMenu collapsed={leftSidebarCollapsed} />
        <LibraryMenu collapsed={leftSidebarCollapsed} />
      </div>
      <div
        onMouseDown={onMouseDown}
        onKeyDown={onResizerKeyDown}
        role="separator"
        aria-orientation="vertical"
        aria-label="사이드바 너비 조절"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={width}
        tabIndex={0}
        className={`absolute top-5 bottom-5 right-0 w-1 cursor-col-resize z-10 rounded-full hover:bg-white/20 active:bg-white/30 transition-colors ${dragging ? 'bg-white/30' : ''}`}
      />
    </div>
  )
}
