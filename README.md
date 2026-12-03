# Moodify

Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트. 시간대, 날씨, 기분을 분석해 Spotify에서 맞춤 음악을 추천합니다.

## Tech Stack

| 분류 | 기술 |
|------|------|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 + Tailwind CSS v4 (Liquid Glass) |
| Language | TypeScript 5 |
| Auth | NextAuth v4 (Spotify OAuth) |
| DB | Supabase (PostgreSQL) |
| AI | Google Gemini 2.5 Flash |
| API | Spotify Web API, OpenWeatherMap API |
| Test | Playwright |

## 주요 기능

### Moody 무드 추천 (홈)
- **자동 추천**: 시간대 + 날씨 → 자동 무드 감지 → 즉시 추천
- **퀴즈 추천**: 5문항 퀴즈 → Gemini AI 분석 → 맞춤 추천
- **직접 선택**: 7카테고리 59가지 (분위기/기분/상황/장르/국가/연대/템포)
- **채팅 모드**: 자연어 입력 → AI 무드 분석

### 나를 위한 추천 (Moody Pick)
- 리스닝 패턴 (시간대별 분석) + 무드 히스토리 (Supabase Postgres)
- 최근 재생 + 숨겨진 보석 (popularity < 40) + 장르 추천
- 다시 들어볼까? (재발견) + 유사 트랙 추천
- 신곡 알림 (30일 내) + 계절 추천 + 관련 아티스트
- 캐러셀 UX: 마우스 드래그 스크롤 + 데스크톱 좌우 화살표 버튼

### Moody 노트 (취향 분석)
- **주간 리캡**: 이번 주 청취 통계 (곡 수/시간/탑 아티스트/탑 무드 + Moody 코멘트)
- **취향 분석**: 장르 다양성 점수, 무드 프로필, 뱃지 시스템, Moody AI 코멘트

### 플레이리스트
- CRUD + 무한 스크롤 (IntersectionObserver)
- 내 소유 플레이리스트만 사이드바 표시 + 곡 수 실시간 조회
- 플레이리스트 분석 (상위 아티스트, 통계, Moody AI 코멘트)
- 스마트 추천 (상위 아티스트 기반 트랙 제안)

### 기타
- **가사 무드 분석**: Gemini AI로 가사 → 무드/테마/감정 분석 + Moody 코멘트
- **AI DJ 모드**: 큐 끝나기 전 자동으로 비슷한 트랙 추가
- **검색**: 트랙/아티스트/앨범/플레이리스트 통합 검색 (Ctrl+K)
- **통계**: 탑 트랙/아티스트/장르 (기간별) + 6개 요약 카드
- **플레이어**: 셔플/반복, 크로스페이드, PiP, 전체화면 비주얼라이저, 디바이스 볼륨 제어
- **무드 플로우**: 시작→끝 무드 지정 시 3단계 보간 큐 자동 생성
- **스마트 이어듣기**: 큐 종료 시 Moody가 이어듣기 제안
- **모바일**: 하단 네비 (홈/Pick/노트/보관함), 미니 플레이어, 풀스크린 확장 플레이어
- **다크/라이트 테마**: Apple Liquid Glass 디자인
- **Moody 개인화**: 닉네임 + 시간대/취향 기반 인사말
- **PWA**: 설치 가능한 앱 + 정적 오프라인 폴백 (`public/offline.html`)

## 시작하기

### 환경변수

`.env.example`을 복사해 `.env`를 만들고 값을 채웁니다 (`.env`는 커밋하지 않습니다):

```bash
cp .env.example .env
```

| 변수 | 용도 |
|------|------|
| `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` | Spotify OAuth 앱 |
| `NEXTAUTH_URL` | 앱 주소 (로컬: `http://127.0.0.1:3000`) |
| `NEXTAUTH_SECRET` | 세션 JWT 암호화 키 (`openssl rand -base64 32`) |
| `DATABASE_URL` | Supabase Postgres 연결 문자열 (Transaction pooler, 포트 6543). 스키마는 `supabase/migrations/0001_moodify_schema.sql` |
| `OPENWEATHERMAP_API_KEY` | 날씨 조회 |
| `GEMINI_API_KEY` | Gemini AI 분석 |

### 설치 및 실행

```bash
npm install
npm run dev
```

http://127.0.0.1:3000 에서 접속

> `localhost` 대신 `127.0.0.1`을 사용해야 합니다. Spotify가 localhost redirect URI를 차단합니다.

### 빌드

```bash
npm run build
npm start
```

## 테스트

Playwright 기반 E2E 테스트 (31개 — `smoke.spec.ts` 14개 + `api-reduction.spec.ts` 17개). `playwright.config.ts`가 개발 서버(`127.0.0.1:3000`)를 자동으로 띄웁니다:

```bash
npm run test:e2e            # 헤드리스 실행
npm run test:e2e:ui         # UI 모드 (디버깅)
npm run test:e2e:headed     # 브라우저 표시
```

테스트 범위:
- `next build` 빌드 검증
- 비로그인 페이지 라우트 로딩 (8개 라우트 + `/stats` 리다이렉트)
- PWA 오프라인 폴백 (`/offline.html`이 세션/Next 청크에 의존하지 않는지)
- DOM 구조 검증 (타이틀, lang, 에러 없음)
- API 호출 수 감축(Phase 49) 회귀 검사 — 소스 문자열 검사 12개 + 비로그인 스모크 5개

로그인 상태의 흐름(OAuth, 추천, 플레이리스트, 재생)은 아직 자동 테스트가 없습니다.

### CI

`.github/workflows/ci.yml`이 PR과 `main` push에서 `npm ci` → lint → `npm run typecheck`(`next typegen` + `tsc --noEmit`) → build → `npm audit --audit-level=high`를 실행합니다. E2E는 CI에서 돌지 않습니다.

## 프로젝트 구조

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # 40개 API 라우트
│   ├── for-you/            # 나를 위한 추천
│   ├── search/             # 검색
│   ├── (moody-note)/       # Moody 노트 (공유 레이아웃)
│   │   └── report/         # 취향 분석
│   ├── stats/              # 통계 (→ /report 리다이렉트)
│   ├── playlist/[id]/      # 플레이리스트 상세
│   ├── artist/[id]/        # 아티스트 상세
│   ├── album/[id]/         # 앨범 상세
│   ├── blend/              # 취향 블렌드
│   ├── offline/            # 오프라인 안내 페이지 (SW 폴백은 public/offline.html)
│   └── listen-together/    # 같이 듣기
├── components/             # React 컴포넌트 (~100개)
│   ├── recommend/          # 추천 UI (25개)
│   ├── playlist/           # 플레이리스트 (분석 + 추천 포함)
│   ├── mobile/             # 모바일 전용 (Nav, MiniPlayer, ExpandedPlayer)
│   ├── stats/              # 통계 (Overview 포함)
│   ├── report/             # 리포트 (WeeklyRecap, TasteOverview, GenreDiversity 등)
│   ├── blend/              # 취향 블렌드
│   ├── lyrics/             # 가사 (LyricsPanel, LyricsAnalysis)
│   ├── player/             # 플레이어 (SmartContinueToast)
│   └── common/             # 공통 (Toast, MoodyAvatar, MoodyMessage, Carousel, AppGate)
├── layout/                 # 레이아웃 (Header, LeftSide, Player, RightSide)
├── lib/                    # 유틸리티 + Context + 훅
│   ├── playerContext.tsx    # 플레이어 전역 상태
│   ├── spotify.ts          # Spotify API (직렬 큐)
│   ├── auth.ts             # NextAuth 설정
│   ├── moodyVoice.ts       # Moody 캐릭터 인사말
│   ├── estimateMood.ts     # 장르→무드 매핑
│   ├── djMode.ts           # MOODY DJ 컨텍스트
│   ├── cooldown.ts         # 클라이언트 쿨다운
│   ├── clientCache.ts      # 통합 sessionStorage 캐시
│   ├── lastPlayed.ts       # 마지막 재생 복원
│   ├── blendCompare.ts     # 취향 비교 알고리즘
│   └── recommend.ts        # 추천 매핑 로직
├── hooks/                  # 커스텀 훅
│   └── useMoodyNickname.ts # 닉네임 관리
├── types/                  # TypeScript 타입 정의
e2e/
├── smoke.spec.ts           # 빌드 + 라우트 스모크 + 오프라인 폴백
└── api-reduction.spec.ts   # API 호출 수 감축 회귀 검사
public/
├── sw.js                   # Service Worker (오프라인 네비게이션 폴백만)
├── offline.html            # 정적 오프라인 폴백
└── manifest.json           # PWA 매니페스트
docs/                       # 프로젝트 문서
├── spec.md                 # 기능 명세
├── plan.md                 # 구현 계획
├── tasks.md                # 작업 추적
├── findings.md             # 기술 발견/결정/에러
└── progress.md             # 진행 로그
```

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 프로덕션 서버 |
| `npm run lint` | ESLint |
| `npm run test:e2e` | E2E 테스트 |
| `npm run test:e2e:ui` | E2E 테스트 (UI 모드) |
| `npm run test:e2e:headed` | E2E 테스트 (브라우저 표시) |
| `npm run ship` | 버전 범프 + push |
| `npm run generate:splash` | PWA 스플래시 이미지 생성 |

## 라이선스

Private — © zei
