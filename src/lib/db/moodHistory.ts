import { getSql } from "./client";
import type { MoodHistoryEntry } from "@/types/moodHistory";

type Row = {
  id: string;
  spotify_id: string;
  mood: string;
  feeling: string;
  situation: string | null;
  genres: string[] | null;
  mode: MoodHistoryEntry["mode"];
  track_count: number;
  weather: string | null;
  created_at: Date;
};

function toEntry(r: Row): MoodHistoryEntry {
  return {
    _id: String(r.id),
    spotifyId: r.spotify_id,
    mood: r.mood,
    feeling: r.feeling,
    situation: r.situation ?? undefined,
    genres: r.genres ?? undefined,
    mode: r.mode,
    trackCount: r.track_count,
    weather: r.weather ?? undefined,
    timestamp: r.created_at,
  };
}

/** 최근 기록 (최신순) */
export async function getRecentMoodEntries(spotifyId: string, limit: number): Promise<MoodHistoryEntry[]> {
  const sql = getSql();
  const rows = await sql<Row[]>`
    select * from moodify.mood_history
    where spotify_id = ${spotifyId}
    order by created_at desc
    limit ${limit}
  `;
  return rows.map(toEntry);
}

/** 기간 안의 기록 하나 (가장 최근 것) */
export async function findMoodEntryBetween(spotifyId: string, from: Date, to: Date): Promise<MoodHistoryEntry | null> {
  const sql = getSql();
  const rows = await sql<Row[]>`
    select * from moodify.mood_history
    where spotify_id = ${spotifyId} and created_at between ${from} and ${to}
    order by created_at desc
    limit 1
  `;
  return rows.length ? toEntry(rows[0]) : null;
}

/** 특정 시각 이후의 무드 값 목록 */
export async function getMoodsSince(spotifyId: string, since: Date): Promise<string[]> {
  const sql = getSql();
  const rows = await sql<{ mood: string }[]>`
    select mood from moodify.mood_history
    where spotify_id = ${spotifyId} and created_at >= ${since}
  `;
  return rows.map((r) => r.mood);
}

export type NewMoodEntry = {
  spotifyId: string;
  mood: string;
  feeling: string;
  situation?: string;
  genres?: string[];
  mode: MoodHistoryEntry["mode"];
  trackCount: number;
  weather?: string;
};

/**
 * 기록 추가. 같은 mood+feeling+mode 조합이 `dedupeMs` 안에 이미 있으면 넣지 않고 false를 돌려준다.
 * (확인과 insert를 한 문장으로 처리)
 */
export async function insertMoodEntry(entry: NewMoodEntry, dedupeMs: number): Promise<boolean> {
  const sql = getSql();
  const since = new Date(Date.now() - dedupeMs);
  const rows = await sql`
    insert into moodify.mood_history (spotify_id, mood, feeling, situation, genres, mode, track_count, weather)
    select ${entry.spotifyId}, ${entry.mood}, ${entry.feeling}, ${entry.situation ?? null},
           ${entry.genres ?? null}::text[], ${entry.mode}, ${entry.trackCount}, ${entry.weather ?? null}
    where not exists (
      select 1 from moodify.mood_history
      where spotify_id = ${entry.spotifyId} and mood = ${entry.mood} and feeling = ${entry.feeling}
        and mode = ${entry.mode} and created_at >= ${since}
    )
    returning id
  `;
  return rows.length > 0;
}
