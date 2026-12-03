import postgres from "postgres";

/**
 * Supabase Postgres 연결 (서버 전용).
 *
 * - DATABASE_URL에는 Supabase의 Transaction pooler(포트 6543) 연결 문자열을 넣는다.
 *   서버리스에서는 인스턴스마다 연결이 생기므로 pooler를 거쳐야 연결 수가 넘치지 않는다.
 * - Transaction pooler는 prepared statement를 지원하지 않아 `prepare: false`가 필요하다.
 * - 모듈 import 시점이 아니라 첫 쿼리 시점에 연결한다 (빌드 때 환경 변수가 없어도 되도록).
 */
type Sql = ReturnType<typeof postgres>;

declare global {
  var _moodifySql: Sql | undefined;
}

function isLocalHost(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

export function getSql(): Sql {
  if (global._moodifySql) return global._moodifySql;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 환경 변수를 설정해주세요");

  const sql = postgres(url, {
    prepare: false,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: isLocalHost(url) ? false : "require",
    onnotice: () => {},
  });
  // dev의 HMR, 서버리스의 warm 인스턴스 모두에서 연결을 재사용한다
  global._moodifySql = sql;
  return sql;
}

/** Postgres unique 제약 위반 */
export function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string })?.code === "23505";
}
