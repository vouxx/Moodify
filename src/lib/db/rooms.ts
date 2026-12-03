import { getSql } from "./client";

export type RoomParticipant = { spotifyId: string; name: string };

export type RoomRecord = {
  code: string;
  hostSpotifyId: string;
  hostName: string;
  participants: RoomParticipant[];
  currentTrack: Record<string, unknown> | null;
  createdAt: Date;
  expiresAt: Date;
};

type Row = {
  code: string;
  host_spotify_id: string;
  host_name: string;
  participants: RoomParticipant[];
  current_track: Record<string, unknown> | null;
  created_at: Date;
  expires_at: Date;
};

function toRoom(r: Row): RoomRecord {
  return {
    code: r.code,
    hostSpotifyId: r.host_spotify_id,
    hostName: r.host_name,
    participants: r.participants ?? [],
    currentTrack: r.current_track,
    createdAt: r.created_at,
    expiresAt: r.expires_at,
  };
}

/** 만료된 방 정리 (TTL 대체 — 방을 만들 때마다 호출) */
export async function deleteExpiredRooms(): Promise<void> {
  const sql = getSql();
  await sql`delete from moodify.rooms where expires_at <= now()`;
}

/** 방 생성. 코드가 이미 쓰이고 있으면 null (호출부에서 새 코드로 재시도) */
export async function createRoom(input: {
  code: string;
  hostSpotifyId: string;
  hostName: string;
  expiresAt: Date;
}): Promise<RoomRecord | null> {
  const sql = getSql();
  const host: RoomParticipant = { spotifyId: input.hostSpotifyId, name: input.hostName };
  const rows = await sql<Row[]>`
    insert into moodify.rooms (code, host_spotify_id, host_name, participants, expires_at)
    values (${input.code}, ${input.hostSpotifyId}, ${input.hostName}, ${sql.json([host] as never)}::jsonb, ${input.expiresAt})
    on conflict (code) do nothing
    returning *
  `;
  return rows.length ? toRoom(rows[0]) : null;
}

/** 내가 호스트이거나 참여 중인, 만료되지 않은 방 */
export async function listRoomsForUser(spotifyId: string, limit: number): Promise<RoomRecord[]> {
  const sql = getSql();
  const me = [{ spotifyId }];
  const rows = await sql<Row[]>`
    select * from moodify.rooms
    where (host_spotify_id = ${spotifyId} or participants @> ${sql.json(me as never)}::jsonb)
      and expires_at > now()
    order by created_at desc
    limit ${limit}
  `;
  return rows.map(toRoom);
}

/** 만료되지 않은 방 조회 */
export async function getRoom(code: string): Promise<RoomRecord | null> {
  const sql = getSql();
  const rows = await sql<Row[]>`
    select * from moodify.rooms where code = ${code} and expires_at > now()
  `;
  return rows.length ? toRoom(rows[0]) : null;
}

/** 호스트만 재생 상태 변경 가능. 반영됐으면 true */
export async function setRoomCurrentTrack(
  code: string,
  hostSpotifyId: string,
  currentTrack: Record<string, unknown> | null,
): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    update moodify.rooms
    set current_track = ${currentTrack ? sql.json(currentTrack as never) : null}::jsonb
    where code = ${code} and host_spotify_id = ${hostSpotifyId}
    returning code
  `;
  return rows.length > 0;
}

/** 호스트만 삭제 가능. 삭제됐으면 true */
export async function deleteRoom(code: string, hostSpotifyId: string): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    delete from moodify.rooms where code = ${code} and host_spotify_id = ${hostSpotifyId} returning code
  `;
  return rows.length > 0;
}

/**
 * 방 참가. "만료 전 + 미참가 + 정원 미만" 조건을 where에 넣어 한 문장으로 처리한다
 * (조회 후 추가하면 동시 요청에서 정원 초과·중복 참가가 생김). 추가됐으면 true.
 */
export async function joinRoom(code: string, participant: RoomParticipant, maxParticipants: number): Promise<boolean> {
  const sql = getSql();
  const me = [{ spotifyId: participant.spotifyId }];
  const rows = await sql`
    update moodify.rooms
    set participants = participants || ${sql.json([participant] as never)}::jsonb
    where code = ${code}
      and expires_at > now()
      and not participants @> ${sql.json(me as never)}::jsonb
      and jsonb_array_length(participants) < ${maxParticipants}
    returning code
  `;
  return rows.length > 0;
}
