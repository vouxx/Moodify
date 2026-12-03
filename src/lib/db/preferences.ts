import { getSql } from "./client";

export type PreferencesData = Record<string, any>;

/** 유저 설정 문서 조회. 없으면 null */
export async function getPreferences(spotifyId: string): Promise<PreferencesData | null> {
  const sql = getSql();
  const rows = await sql<{ data: PreferencesData; updated_at: Date }[]>`
    select data, updated_at from moodify.user_preferences where spotify_id = ${spotifyId}
  `;
  if (rows.length === 0) return null;
  return { ...rows[0].data, spotifyId, updatedAt: rows[0].updated_at };
}

/**
 * 유저 설정 문서를 한 트랜잭션 안에서 읽고-고쳐-쓴다 (행 잠금으로 동시 요청 직렬화).
 *
 * - `mutate`가 null을 돌려주면 쓰지 않는다.
 * - `upsert: true`면 문서가 없을 때 빈 문서를 만든 뒤 진행하고, false면 없을 때 아무것도 하지 않는다.
 * - 반환값은 처리 후의 문서 (문서가 없고 upsert가 아니면 null).
 */
export async function mutatePreferences(
  spotifyId: string,
  mutate: (data: PreferencesData) => PreferencesData | null,
  { upsert = true }: { upsert?: boolean } = {},
): Promise<PreferencesData | null> {
  const sql = getSql();
  return sql.begin(async (tx) => {
    if (upsert) {
      await tx`
        insert into moodify.user_preferences (spotify_id) values (${spotifyId})
        on conflict (spotify_id) do nothing
      `;
    }
    const rows = await tx<{ data: PreferencesData }[]>`
      select data from moodify.user_preferences where spotify_id = ${spotifyId} for update
    `;
    if (rows.length === 0) return null;

    const current = rows[0].data ?? {};
    const next = mutate(structuredClone(current));
    if (!next) return current;

    await tx`
      update moodify.user_preferences
      set data = ${tx.json(next as never)}::jsonb, updated_at = now()
      where spotify_id = ${spotifyId}
    `;
    return next;
  }) as Promise<PreferencesData | null>;
}
