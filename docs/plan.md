# Implementation Plan: Moodify

<!-- Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트 기술 구현 계획 -->

## Summary

Next.js 16 App Router + Tailwind CSS v4 + TypeScript 기반 스트리밍 사이트.
Spotify Web API로 음악 데이터, OpenWeatherMap으로 날씨, Gemini 2.5 Flash로 AI 분석.
Outside-In 방식으로 UI → API → 도메인 순서로 확장해왔으며, 60개가 넘는 Phase(전체 목록은 tasks.md)를 거쳐 현재 상태에 도달.

## Requirements

<!-- spec.md의 요구사항을 간단히 정리합니다. -->

1. Moody 무드 추천 (자동/퀴즈/직접 선택 3모드)
2. 나를 위한 추천 (11개 추천 섹션)
3. 검색 (Spotify Search API 프록시)
4. 플레이리스트 CRUD + 분석 + 추천
5. 재생 (SDK + Audio) + 크로스페이드 + AI DJ
6. 취향 리포트 + 리스닝 패턴 + 뱃지
7. 모바일 UI + PWA + 게스트 모드
8. Spotify 429 rate limit 대응 (세마포어 큐 + 쿨다운)

## Critical Files

### Core Libraries

- `src/lib/spotify.ts` — Spotify API 유틸 + spotifyFetch 세마포어 큐
- `src/lib/auth.ts` — NextAuth v4 Spotify Provider 설정
- `src/lib/getAuthToken.ts` — 세션 쿠키 OR Bearer 토큰 인증 헬퍼
- `src/lib/playerContext.tsx` — 플레이어 전역 상태 (SDK + Audio + DJ + 큐)
- `src/lib/cache.ts` — 서버 in-memory 캐시 (Map + TTL + LRU)
- `src/lib/clientCache.ts` — 클라이언트 sessionStorage 캐시 (버전 관리)
- `src/lib/cooldown.ts` — 클라이언트 쿨다운 공유 모듈
- `src/lib/db/client.ts` — Supabase Postgres 연결(`postgres` 드라이버), `src/lib/db/*.ts` — 테이블별 쿼리 모듈

### Key Pages

- `src/app/page.tsx` — 홈 (3모드 추천 탭)
- `src/app/(moody-note)/report/page.tsx` — 취향 리포트
- `src/app/for-you/page.tsx` — Moody Pick (개인화 추천)
- `src/app/search/page.tsx` — 검색 결과
- `src/app/playlist/[id]/page.tsx` — 플레이리스트 상세

### API Routes (주요)

- `src/app/api/for-you/core/route.ts` — 코어 데이터 (top-artists/tracks, recently-played)
- `src/app/api/for-you/sections/route.ts` — 섹션 추천 (계절/무드/신곡 등)
- `src/app/api/for-you/artists/route.ts` — 아티스트 기반 추천
- `src/app/api/playlists/route.ts` — 플레이리스트 목록 (독립 fetchOnce)
- `src/app/api/moody-analyze/route.ts` — Gemini AI 퀴즈 분석

### Configuration

- `src/app/layout.tsx` — 루트 레이아웃 (AppGate, Providers, 모바일 레이어)
- `src/app/globals.css` — Tailwind v4 @theme + glass-panel 유틸리티
- `next.config.mjs` — 보안 헤더, 이미지 도메인, 최적화 설정

## Architecture

### User Flow

```text
사용자 → [Spotify OAuth] → AppGate (세션/게스트 분기)
                                    ↓
                             메인 레이아웃
                     ┌───────────┼───────────┐
                  LeftSide    Content     RightSide
                  (Nav+Lib)   (Pages)    (NowPlaying)
                                    ↓
                              하단 Player
```

### API Flow

```text
클라이언트 → Next.js API Route → spotifyFetch (세마포어 큐)
                                        ↓
                                  Spotify Web API
                                        ↓
                              서버 캐시 (Map + TTL)
                                        ↓
                              클라이언트 캐시 (sessionStorage)
```

### Data Model

```text
Postgres 테이블 (`moodify` 스키마, `supabase/migrations/0001_moodify_schema.sql`):
├── user_preferences  — 테마, 볼륨, 셔플, 반복, DJ모드, 핀, 닉네임, 온보딩
├── mood_history      — 추천 이벤트 (mood, feeling, mode, timestamp)
├── listening_history — 재생 히스토리 축적 (최대 500개)
├── rooms             — 같이 듣기 방 (24h TTL)
├── blends            — 취향 블렌드 (24h TTL)
└── (blacklist는 user_preferences.data 안에 저장)

Client Storage:
├── localStorage     — 게스트 플래그, 플레이리스트, 핀, 온보딩, 테마, 마지막 재생
└── sessionStorage   — API 캐시 (CACHE_VERSION 자동 무효화)
```

## Implementation Steps

<!-- Phase별 구현 내역. 각 Phase는 하나의 기능 단위 또는 개선 묶음. -->

### Phase 1~5: 프로젝트 기반 + 코어 기능 ✅

- 기존 코드 정리 + Spotify OAuth + OpenWeatherMap 연동
- Spotify API 유틸 + 조건-장르 매핑 로직
- 메인 페이지 추천 UI + 사이드바
- PlayerContext + 재생 컨트롤 연동
- 반응형 + 에러 핸들링 + Next.js 16 마이그레이션

### Phase 6: 10대 기능 확장 ✅

- MongoDB, 검색, 공유, 최근 재생 추천, 통계, 테마, 플레이리스트 CRUD, 자동 무드, 크로스페이드, 같이 듣기

### Phase 7~9: 홈 재구성 + UX + Moody AI ✅

- 홈 AI 중심 재구성 + /for-you 분리
- 셔플/반복 동기화, playId 재생 트리거 분리
- Moody 캐릭터 브랜딩 + 5문항 퀴즈 + Gemini AI

### Phase 10~11: 디자인 개선 ✅

- 시작화면 애니메이션, 로고, 폰트 계층, PiP
- Liquid Glass 리디자인 (glass-panel, 컬러 통일)

### Phase 12~16: API 안정화 + 최적화 ✅

- spotifyFetch 직렬 큐 + 429 재시도
- API 통합 엔드포인트 (/api/for-you)
- UX 폴리싱, 코드 리팩토링, 레거시 정리
- 플레이리스트 429 안정화

### Phase 17~19: 기능 확장 ✅

- 직접 선택 7카테고리 59개 선택지
- For-You 5대 기능 (숨겨진 보석, 관련 아티스트, 리스닝 패턴, 무드 히스토리, 리포트)
- 플레이리스트 전체 트랙 + 무한 스크롤

### Phase 20~22: 모바일 + 개인화 + 문서화 ✅

- 모바일 UI (5탭 네비, 미니/확장 플레이어)
- Moody 개인화 (Voice, 닉네임, MoodyMessage, estimateMood)
- For-You 4섹션 (Rediscover, SimilarTracks, NewReleases, Seasonal)
- 플레이리스트 분석/추천, 통계 확장
- Playwright E2E 31개 테스트 (smoke 14 + api-reduction 17)
- 문서화 업데이트

### Phase 23~28: 고급 기능 ✅

- 가사 무드 분석 (Gemini)
- AI DJ 모드 (규칙 기반 자동 트랙 추가)
- 음악 일기 (캘린더 + 메모)
- 취향 블렌드 (호환성 점수)
- PWA (manifest + SW + 스플래시 36개)
- 디바이스 패널 강화

### Phase 29~30: UI 통일 + 게스트 모드 ✅

- MoodyMessage 통일, Moody 노트 탭 합침
- 게스트 모드 (AppGate + localStorage)
- 데이터 영속성 (localStorage + 서버 DB 이중)
- 로딩 최적화 (Dynamic import, Preconnect)

### Phase 31~40: 버그 수정 + 성능 + 기능 추가 ✅

- 플레이리스트 곡 수 버그, 모바일 UX, PWA 스플래시
- 클라이언트 캐시 통합, 429/403 쿨다운
- 마지막 재생곡 기억, 하단바 4개로 축소
- 플레이리스트 기반 추천, 청취 통계 안내

### Phase 41~50: 마무리 + 최적화 ✅

- Like 버튼 수정, 카피라이트, WeeklyRecap 이동
- 13가지 이슈 일괄 수정 (중복 방지, 캐러셀, 리스닝 패턴 축적)
- 페이지 로딩 성능 전면 개선 (AppGate 동기화, rAF, 스켈레톤)
- API 호출 수 감축 (세마포어, 프리페치 캐시)
- 버전 자동 관리 (standard-version), 보안 패치

### Phase 51~56: 모바일 앱 + API 마이그레이션 + 아이콘 통일 ✅

- Bearer 토큰 인증 (36개 API 라우트)
- Spotify 2026.02 API 마이그레이션 (/me/playlists, /items)
- 플레이리스트 삭제 기능
- About 페이지, 로딩/Progress 수정
- 아이콘 Lucide 통일 + 재생버튼 스타일

## Verification

### Build

```bash
npm run build
```

### Test

```bash
npm run test:e2e
```

### Manual Test

1. 홈 페이지 3모드 추천 (자동/퀴즈/직접)
2. For-You 11개 섹션 로딩
3. 플레이리스트 생성/삭제/트랙 추가
4. 모바일 UI (미니/확장 플레이어, 하단 탭)
5. 게스트 모드 진입 + 로그인 유도
6. 다크/라이트 테마 전환

## Considerations

### Spotify Rate Limit

- 개발 모드 앱은 엄격한 rate limit 적용 (429 빈번)
- `spotifyFetch` 세마포어 큐 (동시 2개, 100ms 간격) + 서버 Retry-After 존중
- 사용자 액션(생성/삭제)은 spotifyFetch 우회 → 직접 fetch + 재시도
- 클라이언트 쿨다운 (429 감지 시 일정 시간 요청 차단)

### 캐시 전략

- 서버: in-memory Map (TTL 1~10분, LRU 100개 제한)
- 클라이언트: sessionStorage (CACHE_VERSION 자동 무효화) + localStorage (영구 데이터)
- SWR 패턴: 캐시 즉시 표시 + 백그라운드 갱신 (상세 페이지)

### Spotify API 변경 대응

- 2026.02: `/users/{id}/playlists` → `/me/playlists`, `/tracks` → `/items`
- `item.tracks ?? item.items` 양쪽 대응
- Recommendations API deprecated → Search API 장르 기반 대체
