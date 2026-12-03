"use client";

import { memo, useEffect, useRef } from "react";
import { usePlayer } from "@/lib/playerContext";
import { formatDuration } from "@/lib/spotify";
import Image from "next/image";
import { MdMusicNote } from "react-icons/md";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { RxDragHandleDots2 } from "react-icons/rx";
import { IoClose } from "react-icons/io5";
import type { SpotifyTrack } from "@/lib/spotify";
import { getAlbumImage } from "@/lib/utils";
import { activateOnKey } from "@/lib/a11y";

interface SortableItemProps {
  track: SpotifyTrack;
  index: number;
  isCurrent: boolean;
  isPast: boolean;
  isPlaying: boolean;
  sortId: string;
  onPlay: () => void;
  onRemove: () => void;
}

const SortableQueueItem = memo(function SortableQueueItem({ track, index, isCurrent, isPast, isPlaying, sortId, onPlay, onRemove }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: sortId });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
  };

  const albumImg = getAlbumImage(track.album.images, "small");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-1.5 pl-1 pr-4 py-1.5 rounded-md group/item
        transition-colors duration-150
        ${isCurrent ? "bg-white/10 border-l-2 border-pink" : "border-l-2 border-transparent hover:bg-white/5"}
        ${isPast ? "opacity-40" : ""}
      `}
    >
      {/* 드래그 핸들 */}
      <button
        {...attributes}
        {...listeners}
        aria-label={`${track.name} 순서 변경`}
        className="text-lightgray/30 hover:text-lightgray cursor-grab active:cursor-grabbing shrink-0 touch-none"
      >
        <RxDragHandleDots2 size={14} />
      </button>

      {/* 번호 / 재생 아이콘 */}
      <div className="w-4 text-center shrink-0" onClick={onPlay}>
        {isCurrent && isPlaying ? (
          <div className="flex items-end justify-center gap-[2px] h-3">
            <span className="w-[2px] h-full bg-pink animate-pulse rounded-full" />
            <span className="w-[2px] h-2/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "150ms" }} />
            <span className="w-[2px] h-1/3 bg-pink animate-pulse rounded-full" style={{ animationDelay: "300ms" }} />
          </div>
        ) : isCurrent ? (
          <span className="text-pink text-xs font-bold">{index + 1}</span>
        ) : (
          <span className="text-xs text-lightgray/70">{index + 1}</span>
        )}
      </div>

      {/* 앨범 커버 */}
      <div className="w-9 h-9 rounded overflow-hidden shrink-0 bg-lineblack cursor-pointer" onClick={onPlay}>
        {albumImg ? (
          <Image src={albumImg} alt={track.album.name} width={36} height={36} className="w-9 h-9 object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MdMusicNote className="text-lightgray/50 text-xs" />
          </div>
        )}
      </div>

      {/* 트랙 정보 */}
      <div
        className="min-w-0 flex-1 cursor-pointer"
        onClick={onPlay}
        role="button"
        tabIndex={0}
        aria-label={`${track.name} 재생`}
        onKeyDown={activateOnKey(onPlay)}
      >
        <p className={`text-xs leading-4 truncate ${isCurrent ? "text-pink font-semibold" : "text-white"}`}>
          {track.name}
        </p>
        <p className="text-xs leading-3 text-lightgray/70 truncate mt-0.5">
          {track.artists.map((a) => a.name).join(", ")}
        </p>
      </div>

      {/* 시간 / 삭제 */}
      <span className="text-xs text-lightgray/50 shrink-0 tabular-nums group-hover/item:hidden group-focus-within/item:hidden">
        {formatDuration(track.duration_ms)}
      </span>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        aria-label={`${track.name} 재생 목록에서 삭제`}
        className="hidden group-hover/item:block group-focus-within/item:block text-lightgray/50 hover:text-white shrink-0 transition-colors"
      >
        <IoClose size={14} />
      </button>
    </div>
  );
});

export default function NowPlayingQueue() {
  const { queue, currentIndex, isPlaying, playQueueIndex, reorderQueue, removeFromQueue } = usePlayer();
  const currentRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    if (currentRef.current) {
      currentRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentIndex]);

  if (queue.length === 0) return null;

  const sortIds = queue.map((t, i) => `${t.id}-${i}`);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sortIds.indexOf(active.id as string);
    const newIndex = sortIds.indexOf(over.id as string);
    if (oldIndex !== -1 && newIndex !== -1) {
      reorderQueue(oldIndex, newIndex);
    }
  };

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div className="flex items-center justify-between mb-2 pr-4">
        <div>
          <h3 className="text-sm font-bold text-white">재생 목록</h3>
          <p className="text-xs text-lightgray mt-0.5">
            {queue.length}곡
            {currentIndex >= 0 && ` · ${currentIndex + 1}번째 재생 중`}
          </p>
        </div>
      </div>

      <div className="overflow-y-auto flex-1 scrollbar-thin">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sortIds} strategy={verticalListSortingStrategy}>
            {queue.map((track, idx) => {
              const isCurrent = idx === currentIndex;
              const isPast = currentIndex >= 0 && idx < currentIndex;

              return (
                <div key={sortIds[idx]} ref={isCurrent ? currentRef : undefined}>
                  <SortableQueueItem
                    track={track}
                    index={idx}
                    isCurrent={isCurrent}
                    isPast={isPast}
                    isPlaying={isPlaying}
                    sortId={sortIds[idx]}
                    onPlay={() => playQueueIndex(idx)}
                    onRemove={() => removeFromQueue(idx)}
                  />
                </div>
              );
            })}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
