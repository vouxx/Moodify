/** 클라이언트 쿨다운 공유 모듈
 *
 * React Context가 아닌 모듈 레벨 상태로 관리 —
 * 컴포넌트 리렌더 없이 fetch 전에 체크만 하면 됨.
 */

let _clientCooldownUntil = 0;

/** 클라이언트 쿨다운 설정 (기본 15초) */
export function setClientCooldown(durationMs: number = 15000): void {
  _clientCooldownUntil = Date.now() + durationMs;
}

/** 현재 쿨다운 중인지 확인 */
export function isClientCoolingDown(): boolean {
  return Date.now() < _clientCooldownUntil;
}

/** 남은 쿨다운 시간 (ms) */
export function clientCooldownRemaining(): number {
  return Math.max(0, _clientCooldownUntil - Date.now());
}
