"use client";

import { useState, useCallback } from "react";
import type { MonthData } from "@/types/diary";
import { IoSave } from "react-icons/io5";

const MOOD_OPTIONS = [
  { key: "energetic", label: "신나는", emoji: "⚡" },
  { key: "calm", label: "차분한", emoji: "🍃" },
  { key: "happy", label: "행복한", emoji: "😊" },
  { key: "sad", label: "슬픈", emoji: "🌧" },
  { key: "romantic", label: "로맨틱", emoji: "💕" },
  { key: "dreamy", label: "몽환적", emoji: "🌙" },
  { key: "dark", label: "어두운", emoji: "🖤" },
  { key: "groovy", label: "그루비", emoji: "🎵" },
  { key: "epic", label: "웅장한", emoji: "🔥" },
  { key: "nostalgic", label: "그리운", emoji: "📷" },
];

interface DayDetailProps {
  date: string;
  data: MonthData;
  onSaveNote: (date: string, note: string, mood: string | null) => Promise<void>;
}

export default function DayDetail({ date, data, onSaveNote }: DayDetailProps) {
  const existingNote = data.notes[date] ?? "";
  const existingMood = data.diaryMoods?.[date] ?? null;
  const [note, setNote] = useState(existingNote);
  const [mood, setMood] = useState<string | null>(existingMood);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // date가 바뀌면 초기화
  const [prevDate, setPrevDate] = useState(date);
  if (date !== prevDate) {
    setPrevDate(date);
    setNote(data.notes[date] ?? "");
    setMood(data.diaryMoods?.[date] ?? null);
    setSaved(false);
  }

  const hasChanges = note !== existingNote || mood !== existingMood;

  const handleSave = useCallback(async () => {
    setSaving(true);
    await onSaveNote(date, note, mood);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [date, note, mood, onSaveNote]);

  const dateParts = date.split("-");
  const dateLabel = `${parseInt(dateParts[1])}월 ${parseInt(dateParts[2])}일`;

  return (
    <div className="flex flex-col gap-4 h-full">
      <h3 className="text-lg font-semibold text-white shrink-0">{dateLabel}</h3>

      {/* 무드 선택 */}
      <div className="shrink-0">
        <p className="text-xs text-white/40 mb-2">오늘의 무드</p>
        <div className="flex flex-wrap gap-1.5">
          {MOOD_OPTIONS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMood(mood === m.key ? null : m.key)}
              className={`px-2.5 py-1.5 rounded-full text-xs transition-all ${
                mood === m.key
                  ? "bg-accent/20 text-accent ring-1 ring-accent/30"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/70"
              }`}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 메모 */}
      <div className="flex-1 flex flex-col min-h-0">
        <p className="text-xs text-white/40 mb-2 shrink-0">메모</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="오늘 어떤 기분이었어?"
          maxLength={500}
          className="w-full flex-1 min-h-[120px] bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white/80 placeholder-white/20 resize-none focus:outline-none focus:border-accent/50 transition-colors"
        />
        <div className="flex items-center justify-between mt-2 shrink-0">
          <span className="text-xs text-white/20">{note.length}/500</span>
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
              saved
                ? "bg-green-500/20 text-green-300"
                : saving
                  ? "bg-white/5 text-white/30"
                  : hasChanges
                    ? "bg-accent/20 text-accent hover:bg-accent/30"
                    : "bg-white/5 text-white/20"
            }`}
          >
            <IoSave size={14} />
            {saved ? "저장됨" : saving ? "저장 중..." : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
