/** 서버 라우트용 입력 검증 헬퍼 (외부 의존성 없이 최소한만) */

const SPOTIFY_ID_RE = /^[A-Za-z0-9]{22}$/;
const SPOTIFY_TRACK_URI_RE = /^spotify:(track|episode):[A-Za-z0-9]{22}$/;

/** Spotify base62 ID (22자). URL 경로에 넣기 전에 반드시 확인 — "../" 같은 경로 조작 차단 */
export function isSpotifyId(value: unknown): value is string {
  return typeof value === "string" && SPOTIFY_ID_RE.test(value);
}

export function isSpotifyTrackUri(value: unknown): value is string {
  return typeof value === "string" && SPOTIFY_TRACK_URI_RE.test(value);
}

/** 길이 제한이 있는 문자열 (빈 문자열 허용) */
export function isString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length <= maxLength;
}

/** 길이 제한이 있는 비어있지 않은 문자열 */
export function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxLength;
}

/** 문자열 배열 (개수·원소 길이 제한) */
export function isStringArray(value: unknown, maxItems: number, maxLength: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every((v) => typeof v === "string" && v.length <= maxLength)
  );
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 허용 목록에 있는 값인지 확인 (프로토타입 키 "__proto__" 등은 통과하지 못함) */
export function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

/** 문자열이 아니거나 너무 길면 잘라서 안전한 문자열로 변환 (프롬프트 삽입용) */
export function clampString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.slice(0, maxLength);
}

/** 문자열만 남기고 개수·길이를 제한한 배열로 변환 (프롬프트 삽입용) */
export function clampStringArray(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string")
    .slice(0, maxItems)
    .map((v) => v.slice(0, maxLength));
}
