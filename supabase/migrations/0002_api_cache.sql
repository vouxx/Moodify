-- 서버 API 결과 캐시 (Spotify 호출이 많은 추천 API용)
-- 서버 메모리 캐시는 인스턴스가 바뀌거나 배포하면 사라지므로, 같은 결과를 DB에도 보관한다.
-- Supabase 대시보드 > SQL Editor 에서 실행한다. 여러 번 실행해도 안전하다.

create table if not exists moodify.api_cache (
  key        text primary key,
  data       jsonb       not null,
  expires_at timestamptz not null
);
create index if not exists api_cache_expires_idx on moodify.api_cache (expires_at);

alter table moodify.api_cache enable row level security;
revoke all on moodify.api_cache from anon, authenticated;
