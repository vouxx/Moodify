-- Moodify 스키마 (Supabase Postgres)
-- Supabase 대시보드 > SQL Editor 에 그대로 붙여 넣어 실행한다. 여러 번 실행해도 안전하다.
--
-- 전용 스키마(moodify)를 쓰므로 같은 프로젝트의 다른 테이블과 섞이지 않는다.
-- 이 스키마는 Supabase API(PostgREST) 노출 대상(public)이 아니고, 앱은 서버에서
-- DATABASE_URL(postgres 역할)로만 접속한다. 혹시 노출되더라도 anon/authenticated 키로는
-- 읽고 쓸 수 없도록 RLS를 켜고 정책은 만들지 않는다.

create schema if not exists moodify;

-- 유저 설정 (테마, 재생 옵션, moodyProfile, blacklist, pinnedPlaylists 등) — 문서 형태 그대로 jsonb 보관
create table if not exists moodify.user_preferences (
  spotify_id text primary key,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 무드 추천 기록
create table if not exists moodify.mood_history (
  id          bigint generated always as identity primary key,
  spotify_id  text        not null,
  mood        text        not null,
  feeling     text        not null,
  situation   text,
  genres      text[],
  mode        text        not null check (mode in ('auto', 'manual', 'quiz', 'chat')),
  track_count integer     not null default 0,
  weather     text,
  created_at  timestamptz not null default now()
);
create index if not exists mood_history_user_time_idx
  on moodify.mood_history (spotify_id, created_at desc);

-- 최근 재생 누적 (리스닝 패턴 분석용)
create table if not exists moodify.listening_history (
  spotify_id text        not null,
  played_at  timestamptz not null,
  artists    jsonb       not null default '[]'::jsonb,
  primary key (spotify_id, played_at)
);

-- 같이 듣기 방
create table if not exists moodify.rooms (
  code            text primary key,
  host_spotify_id text        not null,
  host_name       text        not null,
  participants    jsonb       not null default '[]'::jsonb,
  current_track   jsonb,
  created_at      timestamptz not null default now(),
  expires_at      timestamptz not null
);
create index if not exists rooms_host_idx on moodify.rooms (host_spotify_id);
create index if not exists rooms_expires_idx on moodify.rooms (expires_at);

-- 취향 블렌드
create table if not exists moodify.blends (
  code       text primary key,
  user_a     jsonb       not null,
  user_b     jsonb,
  result     jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists blends_expires_idx on moodify.blends (expires_at);

alter table moodify.user_preferences  enable row level security;
alter table moodify.mood_history      enable row level security;
alter table moodify.listening_history enable row level security;
alter table moodify.rooms             enable row level security;
alter table moodify.blends            enable row level security;

revoke all on schema moodify from anon, authenticated;
revoke all on all tables in schema moodify from anon, authenticated;
