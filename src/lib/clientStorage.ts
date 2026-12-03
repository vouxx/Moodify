/** 로그아웃 시 브라우저에 남는 계정별 데이터 정리
 *
 * 같은 브라우저에서 다른 계정으로 로그인했을 때 이전 계정의
 * 플레이리스트/재생 큐/검색 기록이 보이지 않도록 한다.
 */

// 기기 단위 설정·공용 캐시는 유지 (테마, 곡 단위 가사 캐시)
const KEEP_KEYS = new Set(["moodify_theme", "moodify_lyrics_cache"]);

export function clearUserStorage(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("moodify_") && !KEEP_KEYS.has(key)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {}
  try {
    // sessionStorage는 전부 계정별 API 응답 캐시
    sessionStorage.clear();
  } catch {}
}
