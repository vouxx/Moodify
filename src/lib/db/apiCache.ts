import { getSql } from "./client";

/** 만료되지 않은 캐시 값. 없으면 null */
export async function readApiCache<T>(key: string): Promise<T | null> {
  const sql = getSql();
  const rows = await sql<{ data: T }[]>`
    select data from moodify.api_cache where key = ${key} and expires_at > now()
  `;
  return rows.length ? rows[0].data : null;
}

/** 캐시 저장 (같은 키는 덮어씀) */
export async function writeApiCache(key: string, data: unknown, expiresAt: Date): Promise<void> {
  const sql = getSql();
  await sql`
    insert into moodify.api_cache (key, data, expires_at)
    values (${key}, ${sql.json(data as never)}::jsonb, ${expiresAt})
    on conflict (key) do update set data = excluded.data, expires_at = excluded.expires_at
  `;
}

/** 만료된 캐시 정리 */
export async function deleteExpiredApiCache(): Promise<void> {
  const sql = getSql();
  await sql`delete from moodify.api_cache where expires_at <= now()`;
}
