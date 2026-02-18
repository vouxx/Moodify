import type { MoodHistoryEntry } from "./moodHistory";

export interface DiaryNote {
  _id?: string;
  spotifyId: string;
  date: string; // YYYY-MM-DD
  note: string;
  mood?: string;
  updatedAt: Date;
}

export interface DayData {
  entries: MoodHistoryEntry[];
  note?: DiaryNote;
}

export interface MonthData {
  days: Record<string, { moods: string[]; entryCount: number }>;
  notes: Record<string, string>;
  diaryMoods: Record<string, string>; // date -> mood (일기에서 직접 선택한 무드)
}
