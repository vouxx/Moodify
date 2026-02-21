/** 마지막 재생 상태 localStorage 저장/복원
 *
 * 새로고침 시 이전에 듣던 곡과 큐를 복원합니다.
 * 자동 재생하지 않고, 플레이어에 상태만 표시합니다.
 */

import type { SpotifyTrack } from "./spotify";

const STORAGE_KEY = "moodify_last_played";
const MAX_QUEUE_ITEMS = 20;

export interface LastPlayedState {
  track: SpotifyTrack;
  queue: SpotifyTrack[];
  index: number;
  timestamp: number;
}

/** 마지막 재생 상태 저장 */
export function saveLastPlayed(state: Omit<LastPlayedState, "timestamp">): void {
  try {
    const data: LastPlayedState = {
      ...state,
      queue: state.queue.slice(
        Math.max(0, state.index - 5),
        state.index + MAX_QUEUE_ITEMS,
      ),
      index: Math.min(state.index, 5),
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

/** 마지막 재생 상태 불러오기 */
export function loadLastPlayed(): LastPlayedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: LastPlayedState = JSON.parse(raw);
    if (!data.track?.id || !Array.isArray(data.queue)) return null;
    return data;
  } catch {
    return null;
  }
}

/** 마지막 재생 상태 삭제 */
export function clearLastPlayed(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
