# 기술 발견 / 결정 / 에러 기록

## 결정 사항

| 날짜 | 결정 | 이유 |
|------|------|------|
| 2026-02-17 | 기존 spotify 레포 재활용 | Next.js 14 + Tailwind + NextAuth 스택 유지 |
| 2026-02-17 | 스트리밍 사이트로 방향 전환 | Spotify 클론이 아닌 독자적 스트리밍 서비스 |
| 2026-02-17 | Spotify Web API 데이터 소스 | 기존 Client Credentials 연동 있음, 장르/추천 API 활용 |
| 2026-02-17 | OpenWeatherMap 날씨 API | 무료 티어, 간단한 REST API |
| 2026-02-17 | 조건-장르 매핑 + audio features | Spotify recommendations API의 seed_genres + target_* 파라미터 활용 |
| 2026-02-17 | MongoDB 유저 설정 저장 | 테마, 볼륨, 크로스페이드 등 유저 설정 영속화 |
| 2026-02-17 | Spotify Search API로 추천 대체 | Recommendations API deprecated (2024.11) → Search API 장르 기반 검색으로 대체 |
| 2026-02-17 | 볼륨 기반 크로스페이드 | Spotify Web Playback SDK 단일 플레이어 제약 → 볼륨 ramp 방식 |
| 2026-02-17 | 폴링 기반 리스닝 룸 | WebSocket 없이 5초 간격 폴링으로 재생 동기화 (MongoDB) |
| 2026-02-17 | 홈 AI 중심 재구성 | 개인화 추천(장르/최근재생)은 /for-you로 분리, 홈은 AI 무드 추천 집중 |
| 2026-02-17 | Moody 캐릭터 브랜딩 | "AI"를 "Moody"로 의인화하여 사용자와 친근한 대화 느낌 부여 |
| 2026-02-17 | Gemini Flash 무료 AI | 퀴즈 분석에 Gemini 2.0 Flash 사용, 무료 + 빠름, AI 실패 시 규칙 기반 폴백 |
| 2026-02-17 | 퀴즈 5문항 추천 | 하루/활동/에너지/분위기/새로움 5단계 질문으로 세밀한 무드 분석 |
| 2026-02-18 | 폰트 계층 통일 | 커스텀 px 사이즈 제거, 페이지 헤더(2xl/3xl)→섹션(lg)→본문(sm)→보조(xs) 4단계 |
| 2026-02-18 | Document PiP 앨범 커버 UI | 풀사이즈 커버 + hover 오버레이가 미니 플레이어보다 시각적 임팩트 우수 |
| 2026-02-18 | SVG 로고 회전 애니메이션 | CSS animation을 SVG `<style>` 내장으로 외부 CSS 의존 없이 동작 |
| 2026-02-18 | Liquid Glass CSS 유틸리티 | `.glass-panel` class로 backdrop-blur + 반투명 surface + hairline border 통일, `background-color` 사용 (shorthand `background` 아님) → inline `backgroundImage`와 충돌 방지 |
| 2026-02-18 | Spotify 429 직렬 큐 | 동시 API 호출로 인한 429 방지를 위해 `spotifyFetch`를 Promise chain 기반 직렬 큐로 구현, 요청 간 100ms 간격 |
| 2026-02-18 | API 통합 엔드포인트 | for-you 페이지 14회 → 5~7회 호출 감소, 단일 `/api/for-you`로 데이터 공유 + 5분 캐시 |
| 2026-02-18 | `me/top/artists` 이미 genres 포함 | 별도 `artists?ids=` 배치 호출 불필요 — 1 API 호출 절약 |
| 2026-02-18 | 모바일 UI 분리 전략 | 데스크탑(LeftSide+Player)과 모바일(MobileNav+MiniPlayer+MobileExpandedPlayer) 완전 분리. `hidden md:block`/`md:hidden`으로 반응형 전환, layout.tsx에서 모바일 컴포넌트를 인증 영역 내부에 배치 |
| 2026-02-18 | Moody Voice 한국어 조사 처리 | 닉네임 뒤 "이"/"가", "은"/"는" 조사를 마지막 문자의 받침 유무로 결정. `charCodeAt` 한글 유니코드 연산 사용 |
| 2026-02-18 | For-You API 단일 엔드포인트 확장 | 4개 추천 섹션(rediscover, similarTracks, newReleases, seasonalTracks)을 기존 `/api/for-you`에 통합. 클라이언트 1회 fetch로 11개 섹션 데이터 수신 |
| 2026-02-18 | 계절별 장르 매핑 | month 기반 봄(3-5)/여름(6-8)/가을(9-11)/겨울(12-2) → 계절별 Spotify 장르 검색 (indie-pop, tropical, singer-songwriter, ambient 등) |
| 2026-02-18 | 플레이리스트 분석 Moody 코멘트 | 10+ 템플릿 기반 상황별 코멘트 (아티스트 수, 장르 다양성, 총 재생시간 등 조건) |
| 2026-02-18 | Playwright 스모크 테스트 도입 | 빌드 검증 + 전체 라우트 로딩 확인으로 회귀 방지. 비로그인 상태에서 layout.tsx가 LandingScreen을 렌더링하므로 모든 라우트에서 동일한 셀렉터로 검증 가능 |
| 2026-02-18 | 분석+일기 "Moody 노트" 합침 | 하단 네비 5개 제한 내에서 페이지 추가 대응. 유저 메뉴/For-You 등 대안 검토 후 탭 전환 방식 선택 |
| 2026-02-18 | Next.js route group 공유 레이아웃 | `(moody-note)` route group으로 report+diary 레이아웃 공유 → 탭 전환 시 MoodyMessage+탭바 리렌더 방지, URL 영향 없음 |
| 2026-02-18 | 일기 무드 직접 선택 | diary_notes에 mood 필드 추가. mood_history(자동 추천 기록)와 분리하되, 캘린더 도트에는 양쪽 무드 합산 표시 |
| 2026-02-18 | 일기 2컬럼 고정 레이아웃 | 캘린더+상세 반반, 데스크탑에서 스크롤 없이 뷰포트 고정. 모바일은 1컬럼 스택 (md 브레이크포인트) |
| 2026-02-18 | 블렌드/같이듣기 메뉴 제거 | 당장 서비스 안 할 기능은 네비에서 제외. 라우트/API는 유지하되 메뉴에서만 숨김 |
| 2026-02-23 | 캐러셀 버튼 배치: overlay → 양옆 flex | 콘텐츠 위 absolute overlay는 카드 클릭 영역 침범 + 라이트 모드 색상 불일치. flex `[버튼][콘텐츠][버튼]` 구조로 양옆 배치가 UX/디자인 모두 우수 |
| 2026-02-23 | 캐러셀 테마 변수 사용 | `bg-black/60` 하드코딩 → `bg-lineblack` + `border-border` + `text-lightgray` CSS 변수로 라이트/다크 동시 대응 |
| 2026-02-23 | 재생목록 active 색상 text-pink 통일 | 재생 바 애니메이션(bg-pink), 곡명(text-pink)과 번호(text-accent)가 불일치 → 전부 text-pink로 통일 |
| 2026-02-25 | NextAuth 세션 쿠키 모바일 미작동 | 모바일 앱(Expo Go)은 웹 쿠키를 공유하지 않아 `getServerSession()`이 항상 null 반환. Bearer 토큰 fallback으로 해결 |
| 2026-02-25 | Bearer 토큰 유저 정보 | 세션에는 email/id가 포함되지만 Bearer 토큰에는 없음. Spotify `/me` API 1회 호출로 유저 정보 확보. 캐싱 고려 가능 |
| 2026-02-25 | Spotify 2026.02 API 엔드포인트 제거 | `POST /users/{id}/playlists` 제거 → `POST /me/playlists`, `/playlists/{id}/tracks` → `/playlists/{id}/items` (GET/POST/PUT/DELETE 모두). 기존 앱 3/9 강제 마이그레이션 |
| 2026-02-25 | 사용자 액션은 spotifyFetch 우회 필요 | `spotifyFetch` 쿨다운(30초)이 생성/삭제 같은 사용자 직접 액션까지 차단. 사용자 액션은 직접 `fetch` + Retry-After 재시도로 분리해야 함 |
| 2026-02-25 | `/me/` 경로의 isCorePath 한계 | `spotifyFetch`에서 `/me/*`는 쿨다운 체크를 우회하지만, Spotify 자체 429 발생 시 30초 전역 쿨다운 설정은 core path 여부와 무관하게 적용 |
| 2026-02-26 | 상세 페이지 SWR 패턴 적용 | artist/album 상세 페이지가 캐시 히트 시 `return` → 데이터 갱신 불가. 캐시 즉시 표시 + 백그라운드 갱신 (for-you 동일 패턴) |
| 2026-02-26 | clientCache readCache에 maxAgeMs 추가 | 캐시 만료 판단용 TTL 파라미터. 기존 `ts` 필드 활용, 기본값 undefined (무제한) |
| 2026-02-26 | For-You 프리페치 3개 확장 | 홈에서 core만 프리페치 → core/sections/artists 전부. 서버 캐시 2시간 TTL이라 추가 429 거의 없음, 30분 TTL |
| 2026-02-26 | AppGate 세션 체크 순서 변경 | `status === "loading"` 전에 `session \|\| guestMode` 체크 → 서버 세션 이미 제공된 경우 로딩 스피너 스킵 |
| 2026-02-26 | PUBLIC_PATHS AppGate 바이패스 | `/about` 같은 공개 경로는 인증 게이트 우회. `usePathname`으로 현재 경로 판별 |
| 2026-02-26 | MoodHistory를 report 페이지로 이동 | 감정 기록은 "Moody Pick"보다 "Moody 노트"에 더 적합. 지난주 비교 카드 추가 (2컬럼) |
| 2026-02-26 | 로그인 버튼 드롭다운 전환 | 텍스트 → BiUser 아이콘 + 드롭다운 (Login, About). UserMenu와 동일한 glass-panel 스타일 |

## 발견 사항

- 기존 `src/pages/token.ts`에 Spotify Client Credentials 토큰 발급 로직 있음
- 기존 레이아웃 3단 구조 (LeftSide 20.8% / Main 57.3% / RightSide 21.9%)
- Player 하단 바에 재생 컨트롤 컴포넌트 풀셋 구현됨
- NextAuth + Spotify Provider 인증 세팅 완료
- Tailwind 커스텀 컬러 (background: #151515, lineblack: #282828 등) 다크 테마

### Spotify Recommendations API (Deprecated)

> **주의**: 2024년 11월 Spotify Recommendations API (`GET /recommendations`) deprecated.
> 대신 Search API (`GET /search`)에서 장르 기반 검색으로 대체.

```
// 기존 (deprecated)
GET /v1/recommendations?seed_genres=indie,chill&target_energy=0.3

// 대체 방식
GET /v1/search?q=genre:indie+genre:chill&type=track&limit=20
```

주요 audio features:
- `energy` (0~1): 에너지 강도
- `valence` (0~1): 긍정도 (높을수록 밝은 곡)
- `danceability` (0~1): 댄서블한 정도
- `tempo`: BPM

### MongoDB 빌드 패턴

MONGODB_URI 환경변수 없이도 빌드 가능하도록 lazy rejection 패턴 사용:
```ts
// throw at module level → 빌드 실패
// Promise lazy rejection → 빌드 성공, 런타임에 에러
clientPromise = new Promise((_, reject) => {
  reject(new Error("MONGODB_URI 환경 변수를 설정해주세요"));
});
```

### Next.js 16 Dynamic Route Params

Next.js 16에서 dynamic route params는 Promise로 래핑됨:
```ts
// Next.js 16
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```

### Tailwind CSS v4 테마

`@theme` 블록에서 CSS 변수 정의, `html.light` 클래스로 라이트 테마 오버라이드:
```css
@theme { --color-background: #151515; }
html.light { --color-background: #f5f5f5; }
```

### useCallback deps 무한루프 패턴

`useCallback`의 deps에 상태값을 넣고, 그 콜백을 `useEffect`의 deps에도 넣으면 무한루프 발생:
```ts
// BAD: 무한루프
const save = useCallback(() => { ... }, [shuffle, repeat]); // deps 변경 → 콜백 재생성
useEffect(() => { save(); }, [shuffle, repeat, save]); // save 변경 → effect 재실행

// GOOD: 콜백 제거, effect에서 직접 처리
useEffect(() => {
  fetch("/api/...", { body: JSON.stringify({ shuffle, repeat }) });
}, [shuffle, repeat]);
```

### 재생 트리거 분리 (playId 패턴)

`queue` 변경과 재생 트리거를 분리하기 위해 `playId` 카운터 사용:
```ts
const [playId, setPlayId] = useState(0);
// queue 변경만으로는 재생 안 됨, playId 증가 시에만 재생
useEffect(() => { /* play */ }, [playId, accessToken, sdkReady]);
// playTrack/next/prev에서 setPlayId(n => n + 1) 호출
```

### Gemini Flash API JSON 파싱

Gemini 응답이 마크다운 코드블록으로 래핑될 수 있으므로 제거 후 파싱:
```ts
const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
const result = JSON.parse(jsonStr);
```

### Spotify API 직렬 큐 (`spotifyFetch`)

개발 모드 앱의 엄격한 rate limit 대응을 위해 Promise chain 기반 직렬 큐 구현:
```ts
let _queue: Promise<void> = Promise.resolve();

export function spotifyFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const job = _queue.then(() => _spotifyFetchInner(url, options));
  _queue = job.then(
    () => new Promise((r) => setTimeout(r, 100)),
    () => new Promise((r) => setTimeout(r, 100)),
  );
  return job;
}
```
- 모든 Spotify API 호출이 순서대로 하나씩 실행 (100ms 간격)
- `Promise.all`로 여러 호출을 동시에 큐잉해도 실제로는 순차 실행
- 429 발생 시 최대 3회 재시도 (Retry-After 헤더 기반, 최대 5초 대기)

### React Strict Mode AbortController 문제

`AbortController`를 useEffect cleanup에서 사용하면 Strict Mode에서 문제 발생:
```ts
// BAD: 첫 effect cleanup에서 abort → fetch 취소 → finally 즉시 실행 → 잘못된 상태
useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal }).finally(() => setLoading(false));
  return () => controller.abort();
}, []);

// GOOD: fetch 취소 않고 결과만 무시
useEffect(() => {
  let cancelled = false;
  fetch(url).finally(() => { if (!cancelled) setLoading(false); });
  return () => { cancelled = true; };
}, []);
```

### AI 폴백 패턴

AI API 호출 실패 시 규칙 기반 로직으로 무중단 전환:
```ts
try {
  const res = await fetch("/api/moody-analyze", { ... });
  if (res.ok) { onComplete(await res.json()); return; }
} catch {}
// 폴백: 규칙 기반 매핑
onComplete(quizToMoodFeeling(updated as QuizAnswer));
```

| 2026-02-18 | React Strict Mode OFF | dev 모드에서 모든 useEffect 2회 실행 → API 호출 2배 → 429 유발, 프로덕션에는 영향 없음 |
| 2026-02-26 | progressRef 패턴 (rAF + state 분리) | `setProgress`를 매 rAF 프레임(~60fps) 호출 → Maximum update depth exceeded. ref로 실시간 추적 + 250ms 간격 state 동기화로 해결 |
| 2026-02-18 | Playlists 큐 분리 | playlists fetch가 spotifyFetch 직렬 큐에 들어가면 429 재시도로 15초+ 블로킹 → 별도 fetch로 분리 |
| 2026-02-18 | 상세페이지 API 패턴 통일 | 플레이리스트 상세가 사이드바 패턴(`retry:true` 200)과 앨범 패턴(HTTP 에러 직접) 혼용 → 앨범 패턴으로 통일. 상세페이지 3종(앨범/아티스트/플레이리스트) 동일 구조 |
| 2026-02-18 | 서버 Retry-After 존중 | 클라이언트 재시도만으로는 429 지속 → 서버에서 Spotify `Retry-After` 헤더(보통 1~2초) 대기 후 1회 재시도가 성공률 높음. `Math.min(retryAfter, 5)` cap으로 과도한 대기 방지 |
| 2026-02-18 | Spotify 개발모드 403/400 | `artists/{id}/top-tracks` 403 Forbidden → Search API 폴백, `albums?limit=20` 400 Invalid limit → limit 파라미터 제거 |
| 2026-02-18 | Spotify Search year 필터 | `year:2020-2029` 형식으로 연대별 검색 가능, genre 쿼리와 결합하여 `genre:pop year:2020-2029` 사용 |
| 2026-02-18 | 직접 선택 7카테고리 구조 | 분위기(10)+기분(10)+상황(10)+장르(12)+국가(6)+연대(7)+템포(4) = 59개 선택지, 장르/국가는 seed_genres 우선 삽입, 연대는 year_range 검색 필터, 템포는 target_tempo BPM |
| 2026-02-18 | CSS animation 충돌 | 같은 요소에 두 클래스가 각각 `animation` 설정 시 마지막이 덮어씀 → 별도 요소(span 중첩)로 분리 |
| 2026-02-18 | MarqueeText overflow 감지 | `truncate` CSS가 scrollWidth 측정 방해 → hidden absolute span + getBoundingClientRect로 정확한 너비 측정 |
| 2026-02-18 | MarqueeText hover+ResizeObserver 충돌 | hover 시 레이아웃 변경(시간/닫기 교체) → ResizeObserver 재계산 → overflow false 전환 → marquee 제거. 해결: overflow는 true→false 전환 금지 |
| 2026-02-18 | MarqueeText children JSX 참조 | JSX children은 매 렌더마다 새 참조 → useEffect [children] 의존 시 매번 재실행 → 빈 deps + key prop으로 해결 |
| 2026-02-18 | MarqueeText 속도 불균일 | 동일 duration에 다른 scroll 거리 → 긴 제목이 빠르게 움직임. 해결: `--marquee-duration`을 offset/8로 비례 계산 |
| 2026-02-18 | 패널 패딩 CSS 구조 | 자식 컴포넌트별 개별 패딩 → 불일치 발생. 해결: 부모(LeftSide, RightSide, layout)에서 일괄 관리 |
| 2026-02-18 | `ssr: false` 서버 컴포넌트 제한 | Next.js 16에서 `next/dynamic`의 `ssr: false`는 Server Component에서 사용 불가. 컴포넌트가 이미 `"use client"` 선언 시 `ssr: false` 불필요 |
| 2026-02-18 | Map 기반 LRU 캐시 | JavaScript Map은 삽입 순서를 보장 → `keys().next().value`로 가장 오래된 항목 접근 가능. get 시 delete+set으로 순서 갱신 |
| 2026-02-18 | Spotify `next` URL 필수 사용 | `/playlists/{id}/tracks?offset=N` 수동 URL → 403 Forbidden. Spotify 응답의 `next` URL에 내부 인증 파라미터가 포함되어 있어 반드시 `next`를 따라가야 함 |
| 2026-02-18 | Spotify 플레이리스트 응답 형식 다양성 | `data.tracks.items`가 표준이나, `data.items.items` 또는 `data.items` 직접 배열인 경우 존재. `data.tracks ?? data.items ?? {}` 폴백 필요 |
| 2026-02-18 | Turbopack `fs` import 문제 | API 라우트에서 Node.js `fs` 모듈 import 시 Turbopack이 번들링 실패 → 500 에러. `console.error`로 대체하거나 서버 출력 리디렉션(`> /tmp/log`)으로 캡처 |
| 2026-02-18 | IntersectionObserver 무한 스크롤 | `rootMargin: "200px"`로 뷰포트 200px 전에 미리 로드, tracks prop 변경 시 `visibleCount` 리셋 필요 |
| 2026-02-18 | Playwright 비로그인 LandingScreen 패턴 | layout.tsx에서 session이 없으면 `{children}` 대신 `<LandingScreen />`을 렌더링 → 모든 라우트에서 동일한 LandingScreen 표시. `/stats`의 `redirect("/report")`도 실행되지 않음 (page 컴포넌트가 렌더링되지 않으므로) |

## 에러 기록

| 날짜 | 에러 | 원인 | 해결 |
|------|------|------|------|
| 2026-02-17 | VisualizerOverlay `@ts-expect-error` unused | TS가 `getDisplayMedia` 타입 인식 | `as any` 캐스트로 변경 |
| 2026-02-17 | VisualizerOverlay wrong props | `analyser`, `barCount` prop 없음 | `lineCount` prop으로 수정 |
| 2026-02-17 | MongoDB build failure | 모듈 레벨 throw | lazy rejection Promise 패턴 적용 |
| 2026-02-17 | Linter가 MdExplore import 제거 | 미사용 import auto-fix | NavigationMenu에서 browse 링크 제거 |
| 2026-02-17 | 유저 설정 저장 무한루프 | useCallback + useEffect deps 순환 | useCallback 제거, effect에서 직접 처리 |
| 2026-02-17 | 페이지 이동 시 자동 재생 | play effect가 queue deps 감시 | playId 카운터로 트리거 분리 |
| 2026-02-18 | React Strict Mode AbortController 문제 | effect 2회 실행 시 첫 cleanup abort → finally 즉시 실행 → 잘못된 상태 | `cancelled` 플래그 패턴으로 교체 (fetch 취소 대신 결과만 무시) |
| 2026-02-18 | Spotify 개발 모드 429 rate limit | 페이지 로드 시 14회 동시 호출 → 엄격한 rate limit 초과 | `spotifyFetch` 직렬 큐 + `/api/for-you` 통합 엔드포인트로 호출 수 절반 감소 |
| 2026-02-18 | 아티스트 페이지 데이터 미표시 | top-tracks 403 + albums 400 (개발모드 API 제한) | Search API 폴백 + limit 파라미터 제거 |
| 2026-02-18 | 시작화면 그라디언트 미작동 | `.landing-enter-2`와 `.landing-gradient-text` 모두 animation 설정 → 마지막만 적용 | h1 안에 span 중첩하여 animation 분리 |
| 2026-02-18 | MarqueeText 애니메이션 반복 재시작 | children JSX가 매 렌더마다 새 참조 → useEffect 재실행 → overflow 리셋 | 빈 deps `[]` + key prop으로 트랙 변경 시만 재마운트 |
| 2026-02-18 | 우측 패널 MarqueeText hover 미작동 | hover 시 레이아웃 변경 → ResizeObserver 재계산 → overflow false 전환 | 우측 패널은 MarqueeText 제거, truncate로 복원 |
| 2026-02-18 | 플레이리스트 상세 429 에러 | `/api/playlists/[id]`가 `spotifyFetch` 직렬 큐 사용 → for-you 등이 큐 점유 시 타임아웃 | 직접 `fetch()` 사용으로 변경 (목록 API와 동일 패턴) |
| 2026-02-18 | 플레이리스트 상세 429 여전히 발생 | 서버가 429를 HTTP 에러 상태로 전달 → 클라이언트가 에러 표시. 목록 API는 `{retry:true}` 200 반환으로 성공 | 목록 API 패턴 적용: 서버는 실패 시 `{playlist:null, tracks:[], retry:true}` 200 반환, 클라이언트는 retry 플래그로 재시도 |
| 2026-02-18 | repeat "one" 한 번만 반복 | `endHandledRef.current`가 한 곡 반복 후 리셋되지 않음 (currentIndex 변경 시만 리셋) | handleEnded에서 repeat "one" 처리 후 1.5초 뒤 endHandledRef 리셋 |
| 2026-02-18 | Spotify API 429 빈번 발생 | spotifyFetch 큐 200ms 딜레이 + for-you 7-8회 호출 + 미캐싱 라우트 | 큐 딜레이 100ms 축소, for-you 검색 2회로 통합, artist 병렬화, 5개 라우트 캐시 추가, albums 큐 제거 |
| 2026-02-18 | 플레이리스트 상세 429 지속 | 사이드바(/api/playlists)는 sessionStorage 캐시로 성공, 상세(/api/playlists/[id])는 매번 새 호출 필요 → 이전 페이지에서 rate limit 이미 소진 | API 패턴 앨범과 통일 (HTTP 에러 직접 반환 + res.status===429 클라이언트 재시도) + 서버 Retry-After 존중 1회 재시도 |
| 2026-02-18 | 플레이리스트 트랙 100개 제한 | Spotify `/playlists/{id}` 응답의 `tracks.items`가 최대 100개만 반환 | Spotify 응답의 `next` URL을 따라가며 전체 트랙 fetch (while loop) |
| 2026-02-18 | `/playlists/{id}/tracks?offset=` 403 Forbidden | 수동으로 offset URL을 만들면 403 반환 | Spotify 응답의 `next` URL을 그대로 사용해야 함 — 내부 토큰/파라미터 포함 |
| 2026-02-18 | Spotify 응답 `data.tracks` 구조 불일치 | `data.tracks.items`가 직접 배열이 아닌 경우 존재 (`data.items` 등 변형) | `data.tracks ?? data.items ?? {}` 폴백 체인으로 다양한 응답 형식 대응 |
| 2026-02-18 | Next.js Turbopack `fs` import 500 에러 | API 라우트에서 `import { appendFileSync } from "fs"` 사용 시 Turbopack 번들링 실패 → 500 Internal Server Error | API 라우트에서 Node.js `fs` 모듈 직접 import 지양, `console.error`로 대체 |
| 2026-02-18 | Gemini 가사 분석 프롬프트 설계 | 가사 → 무드/테마/감정 분석에 moody-analyze와 동일 JSON-only 패턴 사용. temperature 0.7 (0.8보다 낮춤 → 안정적 분류), maxOutputTokens 1024 (분석 결과가 짧으므로) | 캐시키를 `trackName:artistName` 기반으로 설정 (동일 곡 재분석 방지) |
| 2026-02-18 | 가사 분석 컴포넌트 위치 결정 | LyricsPanel 내부 synced/plain 가사 하단에 배치. 별도 패널이 아닌 가사 스크롤 영역 안에 포함 | 가사를 먼저 보고 자연스럽게 분석 버튼 발견하는 UX 흐름 |
| 2026-02-18 | AI DJ 모드 Gemini 미사용 결정 | DJ 추천은 지연 민감 (트랙 끝나기 직전 프리페치). Gemini 호출 시 2~5초 지연 발생 | 규칙 기반: 시드 아티스트 top-tracks + related-artists 활용, 1분 캐시 |
| 2026-02-18 | DJ 프리페치 타이밍 설계 | 큐 잔여 3곡 이하 시 handleEnded에서 fire-and-forget 프리페치. djFetchingRef로 중복 호출 방지 | 기존 큐에 없는 트랙만 추가 (seenIds 필터) |
| 2026-02-18 | djMode 설정 영속화 | playerContext의 prefsLoad/prefsSave 기존 패턴에 djMode 추가. MongoDB user_preferences에 저장 | 디바이스 간 DJ 모드 상태 동기화 |
| 2026-02-18 | 음악 일기 diary_notes 컬렉션 분리 | mood_history는 불변 이벤트 (추천 시 자동 기록), diary_notes는 편집 가능한 메모. 같은 컬렉션에 넣으면 구조가 혼재 | diary_notes: { spotifyId, date (YYYY-MM-DD), note, updatedAt }, upsert로 덮어쓰기 |
| 2026-02-18 | MoodyAvatar size prop 타입 | size는 `"sm" | "md" | "lg" | "xl"` 문자열 enum. 숫자 전달 시 타입 에러 | `size="md"` 형태로 사용 |
| 2026-02-18 | 취향 블렌드 비교 알고리즘 | Jaccard 장르 유사도 40% + 무드 코사인 유사도 30% + 에너지 근접도 30%. 에너지/발렌스는 인기도 기반 추정 (Audio Features API 폐지) | 100점 만점 → 5단계 레이블 (소울메이트/음악 친구/다양한 조합/정반대 매력/미지의 영역) |
| 2026-02-18 | 블렌드 폴링 패턴 | 같이 듣기 rooms 패턴 재사용: 6자리 코드 생성, MongoDB 24시간 TTL, 오너는 5초 폴링으로 참여자 대기 | userA 데이터는 생성 시 수집, userB는 참여 시 수집 + 즉시 비교 |
| 2026-02-18 | BlendPlaylist 제외 결정 | 블렌드 플레이리스트는 공통 아티스트 기반 트랙 수집 필요 → API 호출 증가 + rate limit 리스크. 비교 결과만으로 충분한 가치 제공 | 향후 필요 시 추가 가능 (공통 아티스트 top-tracks) |
| 2026-02-18 | PWA next-pwa 미사용 결정 | @ducanh2912/next-pwa는 추가 의존성 + Turbopack 호환 불확실. 수동 SW가 더 가볍고 제어 용이 | public/sw.js + ServiceWorkerRegister 클라이언트 컴포넌트 (프로덕션 only) |
| 2026-02-18 | themeColor viewport 이동 | Next.js 16에서 metadata.themeColor 경고 → viewport export로 분리 필요 | `export const viewport: Viewport = { themeColor: '#c97282' }` |
| 2026-02-18 | PWA 아이콘 SVG→PNG 변환 | sharp-cli (npx sharp-cli) 사용. logo.svg를 512x512 뷰박스 아이콘으로 재작성 후 192/512/180 리사이즈 | maskable 아이콘은 동일 이미지 사용 (로고가 이미 여백 포함) |
| 2026-02-18 | 디바이스 볼륨 제어 디바운스 | 드래그 중 매 이벤트마다 Spotify API 호출하면 429 발생 | 200ms 디바운스 + 로컬 즉시 UI 업데이트 + API는 디바운스 후 1회 호출 |
| 2026-02-18 | 활성 기기 표시 개선 | 기존: text-pink + "현재 재생 중". 개선: green-400 pulse 도트 + "이 기기에서 재생 중" + bg-white/5 하이라이트 | 활성 기기에만 볼륨 슬라이더 표시 (비활성 기기 볼륨 제어는 Spotify API 미지원) |
| 2026-02-19 | 게스트 모드 AppGate 아키텍처 | layout.tsx가 Server Component → 클라이언트 상태(localStorage) 접근 불가 → AppGate 클라이언트 컴포넌트로 래핑. PlayerProvider 바깥에 배치하여 비로그인 시 SDK 초기화 방지 |
| 2026-02-19 | localStorage + MongoDB 이중 저장 | 핀/온보딩 데이터가 서버 PUT 실패 시 초기화되는 문제 → localStorage 즉시 저장 + 서버 비동기 동기화. 마운트 시 localStorage 먼저 읽어 빠른 복원 |
| 2026-02-19 | Preferences API 모듈 캐시 | page.tsx, LibraryMenu, playerContext 3곳이 동시에 /api/user/preferences 호출 → prefetch.ts에서 Promise 공유 + 30초 TTL 캐시로 1회 네트워크 요청 통합 |
| 2026-02-19 | Server Component에서 ssr:false 불가 | layout.tsx에서 `dynamic(() => import(...), { ssr: false })` 빌드 에러 → `ssr: false` 옵션 제거. "use client" 컴포넌트는 이미 클라이언트 렌더링이므로 불필요 |
| 2026-02-19 | Vercel CLI 프로젝트 연결 주의 | `vercel --prod` 실행 시 기존 프로젝트 미연결 → 새 프로젝트 자동 생성. `vercel link --project <name>` 으로 명시적 연결 필요. `--scope` 플래그로 팀 지정 |
| 2026-02-19 | Spotify `/me/playlists` tracks 필드 누락 | 문서상 `tracks: { href, total }` 반환이나, 실제 응답에서 `tracks` 필드가 undefined로 누락됨. 개별 `/playlists/{id}` 조회로 보완 필요 |
| 2026-02-19 | Spotify fields 쿼리 문법 | `?fields=tracks.total` → 빈 `{}` 반환. 올바른 문법은 `?fields=tracks(total)` (중첩 필드는 괄호 표기) |
| 2026-02-19 | Turbopack `fs` import → API 전체 실패 | API 라우트에서 `import { writeFileSync } from "fs"` → Turbopack 에러 → 외부 try/catch가 삼켜서 `{ playlists: [], retry: true }` 반환. API 라우트에서 Node.js fs 모듈 절대 사용 금지 |
| 2026-02-19 | Next.js 프로덕션 fetch 캐싱 | Route Handler 내 `fetch()` 호출이 기본적으로 Data Cache에 캐싱됨. `cache: "no-store"` 명시해야 매번 fresh fetch |
| 2026-02-19 | Spotify rate limit 배치 전략 | 10개 동시 요청 → 429 빈번 발생. 3개씩 배치 + 200ms 간격이 안전한 수준 |
| 2026-02-21 | PWA 스플래시 스크린 생성 방식 | sharp(Next.js 내장 의존성)로 SVG radialGradient 배경 생성 → icon-512x512.png 합성 → JPEG 출력. 추가 패키지 불필요 |
| 2026-02-21 | iOS apple-touch-startup-image media query | device-width/height(CSS 논리픽셀) + -webkit-device-pixel-ratio + prefers-color-scheme 조합. 1px 오차로도 해당 기기에서 스플래시 미표시 |
| 2026-02-21 | 스플래시 JPEG vs PNG | 스플래시는 투명도 불필요 → JPEG quality 85로 총 1.9MB (PNG 대비 ~70% 절약) |
| 2026-02-21 | Android PWA 스플래시 자동 생성 | Android/Chrome은 manifest.json의 name + background_color + icons로 런타임에 스플래시 자동 생성. 별도 이미지 불필요 |
| 2026-02-21 | Spotify PUT/DELETE Content-Type + body 불일치 | `Content-Type: application/json` 헤더 설정 시 Spotify가 body에서 ids를 읽음. query param만으로 ids 전달 시 body 비어있어 동작 실패. body에 `{ ids: [id] }` JSON 포함 필요 |
| 2026-02-26 | rAF state update 무한루프 | `setProgress` 매 프레임 호출 → deps `[progress, duration, isPlaying]` useEffect 재실행 → Maximum update depth exceeded. useRef로 분리해 250ms 간격 sync |
