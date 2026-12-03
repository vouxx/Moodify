import clientPromise from "@/lib/mongodb";

const DB_NAME = "moodify";
const RETRY_AFTER_MS = 10 * 60 * 1000; // 실패 시 10분 뒤 재시도

let _ensured: Promise<void> | null = null;
let _retryAt = 0;

/**
 * 쿼리 패턴에 필요한 인덱스를 보장한다 (idempotent).
 *
 * - 프로세스당 한 번만 실행되고, 절대 throw하지 않는다 (요청 처리를 막지 않기 위함).
 * - unique 인덱스는 기존 중복 데이터가 있으면 생성에 실패할 수 있다.
 *   그 경우 로그만 남기고 non-unique 인덱스로 대체해 조회 성능만이라도 확보한다.
 * - 데이터를 삭제하는 TTL 인덱스는 여기서 만들지 않는다.
 */
export function ensureIndexes(): Promise<void> {
  if (_ensured) return _ensured;
  if (Date.now() < _retryAt) return Promise.resolve();

  _ensured = (async () => {
    try {
      const client = await clientPromise;
      const db = client.db(DB_NAME);

      const uniqueOrPlain = async (
        collection: string,
        keys: Record<string, 1 | -1>,
      ) => {
        try {
          await db.collection(collection).createIndex(keys, { unique: true });
        } catch (err) {
          console.error(`[mongoIndexes] unique index 생성 실패 (${collection}):`, (err as Error)?.message);
          // 이름이 겹치지 않도록 별도 이름으로 non-unique 인덱스 생성
          const name = `${Object.keys(keys).join("_")}_lookup`;
          await db
            .collection(collection)
            .createIndex(keys, { name })
            .catch((e) => console.error(`[mongoIndexes] fallback index 생성 실패 (${collection}):`, (e as Error)?.message));
        }
      };

      await Promise.all([
        uniqueOrPlain("user_preferences", { spotifyId: 1 }),
        uniqueOrPlain("rooms", { code: 1 }),
        uniqueOrPlain("blends", { code: 1 }),
        uniqueOrPlain("listening_history", { spotifyId: 1, played_at: 1 }),
        db
          .collection("mood_history")
          .createIndex({ spotifyId: 1, timestamp: -1 })
          .catch((e) => console.error("[mongoIndexes] mood_history index 생성 실패:", (e as Error)?.message)),
      ]);
    } catch (err) {
      // 연결 실패 등 — 다음 요청에서 바로 재시도하지 않도록 간격을 둔다
      console.error("[mongoIndexes] ensureIndexes 실패:", (err as Error)?.message);
      _retryAt = Date.now() + RETRY_AFTER_MS;
      _ensured = null;
    }
  })();

  return _ensured;
}
