import { getSql } from "./client";
import type { BlendUserData } from "@/types/blend";

export type BlendRecord = {
  code: string;
  userA: BlendUserData;
  userB: BlendUserData | null;
  result: any | null;
};

type Row = { code: string; user_a: BlendUserData; user_b: BlendUserData | null; result: any | null };

/** 만료된 블렌드 정리 (TTL 대체 — 블렌드를 만들 때마다 호출) */
export async function deleteExpiredBlends(): Promise<void> {
  const sql = getSql();
  await sql`delete from moodify.blends where expires_at <= now()`;
}

/** 블렌드 생성. 코드가 이미 쓰이고 있으면 false (호출부에서 새 코드로 재시도) */
export async function createBlend(code: string, userA: BlendUserData, expiresAt: Date): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    insert into moodify.blends (code, user_a, expires_at)
    values (${code}, ${sql.json(userA as never)}::jsonb, ${expiresAt})
    on conflict (code) do nothing
    returning code
  `;
  return rows.length > 0;
}

/** 만료되지 않은 블렌드 조회 */
export async function getBlend(code: string): Promise<BlendRecord | null> {
  const sql = getSql();
  const rows = await sql<Row[]>`
    select code, user_a, user_b, result from moodify.blends where code = ${code} and expires_at > now()
  `;
  if (rows.length === 0) return null;
  const r = rows[0];
  return { code: r.code, userA: r.user_a, userB: r.user_b, result: r.result };
}

/**
 * 두 번째 유저 참여 + 결과 저장. "아직 결과 없음 + 본인 블렌드 아님"을 where에 넣어
 * 먼저 쓴 쪽만 반영되게 한다. 반영됐으면 true.
 */
export async function completeBlend(code: string, userB: BlendUserData, result: unknown): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    update moodify.blends
    set user_b = ${sql.json(userB as never)}::jsonb, result = ${sql.json(result as never)}::jsonb
    where code = ${code} and result is null and user_a->>'spotifyId' <> ${userB.spotifyId}
    returning code
  `;
  return rows.length > 0;
}
