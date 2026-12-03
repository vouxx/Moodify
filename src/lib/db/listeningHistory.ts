import { getSql } from "./client";

type Artist = { id: string; name: string };
export type ListeningEntry = { played_at: string; artists: Artist[] };

/** recently-played 누적 저장. (spotify_id, played_at) 중복은 건너뛴다 */
export async function saveListeningEntries(spotifyId: string, entries: ListeningEntry[]): Promise<void> {
  const valid = entries.filter((e) => e.played_at && !Number.isNaN(Date.parse(e.played_at)));
  if (valid.length === 0) return;

  const sql = getSql();
  await sql`
    insert into moodify.listening_history (spotify_id, played_at, artists)
    select ${spotifyId}, (e->>'played_at')::timestamptz, coalesce(e->'artists', '[]'::jsonb)
    from jsonb_array_elements(${sql.json(valid as never)}::jsonb) as e
    on conflict (spotify_id, played_at) do nothing
  `;
}

/** 누적된 재생 기록 (최신순) */
export async function getListeningEntries(spotifyId: string, limit: number): Promise<ListeningEntry[]> {
  const sql = getSql();
  const rows = await sql<{ played_at: Date; artists: Artist[] | null }[]>`
    select played_at, artists from moodify.listening_history
    where spotify_id = ${spotifyId}
    order by played_at desc
    limit ${limit}
  `;
  return rows.map((r) => ({ played_at: r.played_at.toISOString(), artists: r.artists ?? [] }));
}
