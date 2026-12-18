# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

<!-- 작업 중 발견한 내용과 결정을 저장하는 지식 베이스입니다. -->

## Requirements

<!-- spec.md의 요구사항을 정리합니다. -->

- Moody AI 캐릭터 기반 음악 추천 (자동/퀴즈/직접 선택 3모드)
- Spotify Web API 기반 검색/재생/플레이리스트/리포트
- 모바일 UI + PWA + 게스트 모드
- Spotify 개발 모드 rate limit 대응 필수

## Research Findings

### 코드베이스 구조

- 기존 `src/pages/token.ts`에 Spotify Client Credentials 토큰 발급 로직 있음
- 기존 레이아웃 3단 구조 (LeftSide 20.8% / Main 57.3% / RightSide 21.9%)
- Player 하단 바에 재생 컨트롤 컴포넌트 풀셋 구현됨
- NextAuth + Spotify Provider 인증 세팅 완료
- Tailwind 커스텀 컬러 (background: #151515, lineblack: #282828 등) 다크 테마

### 기존 패턴

#### Spotify Recommendations API (Deprecated)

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

#### MongoDB 빌드 패턴

MONGODB_URI 환경변수 없이도 빌드 가능하도록 lazy rejection 패턴 사용:
```ts
// throw at module level → 빌드 실패
// Promise lazy rejection → 빌드 성공, 런타임에 에러
clientPromise = new Promise((_, reject) => {
  reject(new Error("MONGODB_URI 환경 변수를 설정해주세요"));
});
```

#### Next.js 16 Dynamic Route Params

Next.js 16에서 dynamic route params는 Promise로 래핑됨:
```ts
// Next.js 16
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```

#### Tailwind CSS v4 테마

`@theme` 블록에서 CSS 변수 정의, `html.light` 클래스로 라이트 테마 오버라이드:
```css
@theme { --color-background: #151515; }
html.light { --color-background: #f5f5f5; }
```

#### useCallback deps 무한루프 패턴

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

#### 재생 트리거 분리 (playId 패턴)

`queue` 변경과 재생 트리거를 분리하기 위해 `playId` 카운터 사용:
```ts
const [playId, setPlayId] = useState(0);
// queue 변경만으로는 재생 안 됨, playId 증가 시에만 재생
useEffect(() => { /* play */ }, [playId, accessToken, sdkReady]);
// playTrack/next/prev에서 setPlayId(n => n + 1) 호출
```

#### Gemini Flash API JSON 파싱

Gemini 응답이 마크다운 코드블록으로 래핑될 수 있으므로 제거 후 파싱:
```ts
const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
const result = JSON.parse(jsonStr);
```

#### Spotify API 직렬 큐 (`spotifyFetch`)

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

#### React Strict Mode AbortController 문제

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

#### AI 폴백 패턴

AI API 호출 실패 시 규칙 기반 로직으로 무중단 전환:
```ts
try {
  const res = await fetch("/api/moody-analyze", { ... });
  if (res.ok) { onComplete(await res.json()); return; }
} catch {}
// 폴백: 규칙 기반 매핑
onComplete(quizToMoodFeeling(updated as QuizAnswer));
```

## Resources

### 문서

- [Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [Google Gemini API](https://ai.google.dev/)
- [NextAuth.js v4](https://next-auth.js.org/)

### 코드 참조

- Spotify API 유틸: `src/lib/spotify.ts`
- 플레이어 상태: `src/lib/playerContext.tsx`
- 서버 캐시: `src/lib/cache.ts`
- 클라이언트 캐시: `src/lib/clientCache.ts`
- 인증 헬퍼: `src/lib/getAuthToken.ts`
- Moody Voice: `src/lib/moodyVoice.ts`

### API 엔드포인트

- POST `/api/moody-analyze` — Gemini AI 퀴즈 분석
- GET `/api/for-you/core` — 코어 데이터 (top-artists/tracks)
- GET `/api/for-you/sections` — 섹션 추천
- GET `/api/for-you/artists` — 아티스트 기반 추천
- GET `/api/playlists` — 플레이리스트 목록
- POST `/api/playlists/create` — 플레이리스트 생성
- DELETE `/api/playlists/[id]/unfollow` — 플레이리스트 삭제
- GET `/api/report` — 취향 리포트
- POST `/api/dj-next` — DJ 추천
- POST `/api/lyrics-analyze` — 가사 무드 분석

## Technical Decisions

<!-- 아키텍처 및 구현 선택과 그 이유입니다. -->

| Decision | Rationale |
| -------- | --------- |
| 기존 spotify 레포 재활용 | Next.js 14 + Tailwind + NextAuth 스택 유지 |
| 스트리밍 사이트로 방향 전환 | Spotify 클론이 아닌 독자적 스트리밍 서비스 |
| Spotify Web API 데이터 소스 | 기존 Client Credentials 연동 있음, 장르/추천 API 활용 |
| OpenWeatherMap 날씨 API | 무료 티어, 간단한 REST API |
| 조건-장르 매핑 + audio features | Spotify recommendations API의 seed_genres + target_* 파라미터 활용 |
| MongoDB 유저 설정 저장 | 테마, 볼륨, 크로스페이드 등 유저 설정 영속화 |
| Spotify Search API로 추천 대체 | Recommendations API deprecated (2024.11) → Search API 장르 기반 검색으로 대체 |
| 볼륨 기반 크로스페이드 | Spotify Web Playback SDK 단일 플레이어 제약 → 볼륨 ramp 방식 |
| 폴링 기반 리스닝 룸 | WebSocket 없이 5초 간격 폴링으로 재생 동기화 (MongoDB) |
| 홈 AI 중심 재구성 | 개인화 추천(장르/최근재생)은 /for-you로 분리, 홈은 AI 무드 추천 집중 |
| Moody 캐릭터 브랜딩 | "AI"를 "Moody"로 의인화하여 사용자와 친근한 대화 느낌 부여 |
| Gemini Flash 무료 AI | 퀴즈 분석에 Gemini 2.0 Flash 사용, 무료 + 빠름, AI 실패 시 규칙 기반 폴백 |
| 퀴즈 5문항 추천 | 하루/활동/에너지/분위기/새로움 5단계 질문으로 세밀한 무드 분석 |
| 폰트 계층 통일 | 커스텀 px 사이즈 제거, 페이지 헤더(2xl/3xl)→섹션(lg)→본문(sm)→보조(xs) 4단계 |
| Document PiP 앨범 커버 UI | 풀사이즈 커버 + hover 오버레이가 미니 플레이어보다 시각적 임팩트 우수 |
| SVG 로고 회전 애니메이션 | CSS animation을 SVG `<style>` 내장으로 외부 CSS 의존 없이 동작 |
| Liquid Glass CSS 유틸리티 | `.glass-panel` class로 backdrop-blur + 반투명 surface + hairline border 통일 |
| Spotify 429 직렬 큐 | 동시 API 호출로 인한 429 방지를 위해 `spotifyFetch`를 Promise chain 기반 직렬 큐로 구현 |
| API 통합 엔드포인트 | for-you 페이지 14회 → 5~7회 호출 감소, 단일 `/api/for-you`로 데이터 공유 + 5분 캐시 |
| 모바일 UI 분리 전략 | 데스크탑과 모바일 완전 분리. `hidden md:block`/`md:hidden`으로 반응형 전환 |
| Moody Voice 한국어 조사 처리 | 닉네임 뒤 "이"/"가", "은"/"는" 조사를 마지막 문자의 받침 유무로 결정 |
| 분석+일기 "Moody 노트" 합침 | 하단 네비 5개 제한 내에서 탭 전환 방식 선택 |
| Next.js route group 공유 레이아웃 | `(moody-note)` route group으로 report+diary 레이아웃 공유 |
| 블렌드/같이듣기 메뉴 제거 | 당장 서비스 안 할 기능은 네비에서 제외. 라우트/API는 유지 |
| 캐러셀 버튼 배치: overlay → 양옆 flex | 카드 클릭 영역 침범 방지 + 라이트 모드 대응 |
| NextAuth 세션 쿠키 모바일 미작동 | 모바일 앱은 웹 쿠키 미공유 → Bearer 토큰 fallback |
| Spotify 2026.02 API 엔드포인트 제거 | `/me/playlists`, `/playlists/{id}/items`로 마이그레이션 |
| 사용자 액션은 spotifyFetch 우회 필요 | 쿨다운이 사용자 직접 액션까지 차단 → 직접 fetch + Retry-After 재시도 |
| 상세 페이지 SWR 패턴 적용 | 캐시 즉시 표시 + 백그라운드 갱신 (for-you 동일 패턴) |
| AppGate 세션 체크 순서 변경 | session/guestMode 체크를 loading보다 먼저 → 스피너 스킵 |
| PUBLIC_PATHS AppGate 바이패스 | `/about` 같은 공개 경로는 인증 게이트 우회 |
| React Strict Mode OFF | dev 모드 useEffect 2회 실행 → API 호출 2배 → 429 유발 |
| progressRef 패턴 (rAF + state 분리) | setProgress 매 프레임 호출 → 무한루프. ref + 250ms 간격 sync |
| Playlists 큐 분리 | spotifyFetch 직렬 큐 블로킹 → 별도 fetch로 분리 |
| 상세페이지 API 패턴 통일 | 앨범 패턴(HTTP 에러 직접)으로 3종 통일 |
| 서버 Retry-After 존중 | Spotify Retry-After 헤더 대기 후 1회 재시도 (최대 5초 cap) |
| Spotify 개발모드 403/400 | top-tracks 403 → Search 폴백, albums 400 → limit 제거 |
| 직접 선택 7카테고리 구조 | 59개 선택지, 장르/국가는 seed_genres, 연대는 year_range, 템포는 BPM |
| Map 기반 LRU 캐시 | Map 삽입 순서 보장 → oldest 항목 제거 용이 |
| Spotify `next` URL 필수 사용 | 수동 offset URL → 403. next URL에 내부 인증 파라미터 포함 |
| AI DJ 모드 Gemini 미사용 | 지연 민감 → 규칙 기반 (top-tracks + related-artists) |
| 취향 블렌드 비교 알고리즘 | Jaccard 40% + 무드 코사인 30% + 에너지 근접도 30% |
| PWA next-pwa 미사용 | Turbopack 호환 불확실 → 수동 SW가 더 가볍고 제어 용이 |
| 게스트 모드 AppGate 아키텍처 | Server Component → 클라이언트 상태 접근 불가 → AppGate 래핑 |
| localStorage + MongoDB 이중 저장 | 서버 실패 시에도 즉시 복원 + 서버 비동기 동기화 |

## Issues Encountered

<!-- 에러 로그의 통합 허브입니다. 모든 에러의 상세 내용을 여기에 기록합니다. -->

### 1. MongoDB 빌드 실패

**문제**: 모듈 레벨 throw로 빌드 실패

**원인**: MONGODB_URI 없을 때 즉시 throw

**해결**: lazy rejection Promise 패턴 적용

**결과**: 빌드 성공, 런타임에만 에러

### 2. useCallback + useEffect 무한루프

**문제**: 유저 설정 저장 시 무한루프 발생

**원인**: useCallback deps 변경 → 콜백 재생성 → useEffect 재실행 순환

**해결**: useCallback 제거, effect에서 직접 처리

**결과**: 해결됨

### 3. React Strict Mode AbortController

**문제**: effect 2회 실행 시 첫 cleanup abort → finally 즉시 실행 → 잘못된 상태

**원인**: AbortController가 모든 pending fetch를 취소

**해결**: `cancelled` 플래그 패턴 (fetch 취소 대신 결과만 무시)

**결과**: 8개 컴포넌트 수정, 해결됨

### 4. Spotify 429 Rate Limit 빈번 발생

**문제**: 페이지 로드 시 14회 동시 호출 → rate limit 초과

**원인**: 개발 모드 앱의 엄격한 rate limit + 동시 호출

**해결**: `spotifyFetch` 직렬 큐 + `/api/for-you` 통합 엔드포인트로 호출 수 절반 감소

**결과**: 429 발생 대폭 감소

### 5. 플레이리스트 상세 429 지속

**문제**: 사이드바는 캐시로 성공하나 상세는 매번 새 호출 필요

**원인**: 이전 페이지에서 rate limit 이미 소진

**해결**: API 패턴 앨범과 통일 (HTTP 에러 직접 반환) + 서버 Retry-After 존중 1회 재시도

**결과**: 안정화

### 6. 플레이리스트 트랙 100개 제한

**문제**: Spotify `/playlists/{id}` 응답이 최대 100개만 반환

**원인**: Spotify API 페이지네이션

**해결**: `next` URL을 따라가며 전체 트랙 fetch (while loop)

**결과**: 전체 트랙 로딩 가능

### 7. MarqueeText 애니메이션 불안정

**문제**: 애니메이션 반복 재시작, hover 충돌, 속도 불균일

**원인**: children JSX 새 참조 + ResizeObserver 재계산 + 고정 duration

**해결**: 빈 deps + key prop + overflow 전환 금지 + offset 비례 duration

**결과**: 안정적 바운스 스크롤

### 8. Turbopack fs import 실패

**문제**: API 라우트에서 Node.js `fs` 모듈 import 시 500 에러

**원인**: Turbopack이 `fs` 번들링 실패

**해결**: `console.error`로 대체, API 라우트에서 fs 절대 사용 금지

**결과**: 해결됨

### 9. rAF state update 무한루프

**문제**: `setProgress` 매 프레임 호출 → Maximum update depth exceeded

**원인**: progress state 변경 → deps useEffect 재실행 → 무한루프

**해결**: useRef로 실시간 추적 + 250ms 간격 state 동기화

**결과**: 해결됨

### 10. Spotify 응답 형식 다양성

**문제**: `data.tracks.items`가 표준이나 변형 존재

**원인**: Spotify API 응답 불일치 (`data.items` 등)

**해결**: `data.tracks ?? data.items ?? {}` 폴백 체인

**결과**: 모든 형식 대응

### 11. CSS animation 충돌

**문제**: 시작화면 그라디언트 미작동

**원인**: 같은 요소에 두 클래스가 각각 animation 설정 → 마지막만 적용

**해결**: h1 안에 span 중첩하여 animation 분리

**결과**: 해결됨

### 12. Spotify `/playlists/{id}/tracks?offset=` 403

**문제**: 수동으로 offset URL을 만들면 403 반환

**원인**: Spotify `next` URL에 내부 인증 파라미터 포함

**해결**: 응답의 `next` URL을 그대로 사용

**결과**: 해결됨

### 13. CSP frame-ancestors에 localhost 미포함 (2026-03-19)

**문제**: vouxx_resume에서 moodify를 iframe으로 로드할 때 CSP 에러 발생 (localhost 개발 환경)

**원인**: `next.config.mjs`의 `frame-ancestors`가 `https://vouxx-resume.vercel.app`만 허용, `http://localhost:3000` 미포함

**해결**: `frame-ancestors`에 `http://localhost:3000` 추가

**결과**: 로컬 개발 환경에서 iframe CSP 에러 제거

### 14. React #418 Hydration Mismatch 재발 (2026-03-20)

**문제**: 프로덕션 빌드에서 `Minified React error #418` 콘솔 에러 발생

**원인**: `AppGate.tsx`의 `useState` 초기값에서 `typeof window !== "undefined"` 분기 사용 — SSR에서 `guestMode=false`(랜딩 페이지), CSR에서 localStorage 읽어 `guestMode=true`(children) → 완전히 다른 HTML 트리

**해결**: `useState(false)`로 통일 + `useEffect`에서 마운트 후 localStorage 읽기. e2e 테스트의 hydration 에러 무시 필터도 제거

**결과**: Playwright 12개 테스트 통과, 콘솔 에러 제거

### 추가 에러 요약

| 날짜 | 에러 | 원인 | 해결 |
|------|------|------|------|
| 2026-02-17 | VisualizerOverlay `@ts-expect-error` unused | TS가 `getDisplayMedia` 타입 인식 | `as any` 캐스트로 변경 |
| 2026-02-17 | Linter가 MdExplore import 제거 | 미사용 import auto-fix | NavigationMenu에서 browse 링크 제거 |
| 2026-02-17 | 페이지 이동 시 자동 재생 | play effect가 queue deps 감시 | playId 카운터로 트리거 분리 |
| 2026-02-18 | repeat "one" 한 번만 반복 | endHandledRef 리셋 안 됨 | handleEnded 후 1.5초 뒤 리셋 |
| 2026-02-18 | 아티스트 페이지 데이터 미표시 | top-tracks 403 + albums 400 | Search API 폴백 + limit 제거 |
| 2026-02-19 | Spotify `/me/playlists` tracks 누락 | 실제 응답에서 undefined | 개별 조회로 보완 |
| 2026-02-19 | Spotify fields 쿼리 문법 오류 | `tracks.total` → 빈 응답 | `tracks(total)` 괄호 표기 |
| 2026-02-19 | Next.js 프로덕션 fetch 캐싱 | Data Cache 기본 활성 | `cache: "no-store"` 명시 |
| 2026-02-21 | Spotify PUT/DELETE body 불일치 | query param만으로 ids 전달 실패 | body에 JSON 포함 |

## Learnings

### Spotify API (2026-02)

- 개발 모드 앱은 프로덕션 대비 rate limit가 매우 엄격 (429 빈번)
- Retry-After 헤더 값이 최대 8791초(~2.4시간)까지 발생 가능 — 공격적 재시도는 역효과
- `next` URL 페이지네이션 사용 필수 (수동 offset → 403)
- `tracks` → `items` 필드명 변경 (2026.02) — 양쪽 대응 필요
- 사용자 직접 액션(생성/삭제)은 spotifyFetch 큐를 우회해야 함
- Spotify 개발 모드 API 제한 (2026-12-03 프로덕션 확인): 검색·아티스트 앨범 목록의 `limit` 최대 10(초과 시 400 `Invalid limit`), `/artists/{id}/top-tracks` 403, 아티스트 객체에서 `genres`/`followers`/`popularity` 제거. `/me/playlists?limit=50`, `/albums/{id}/tracks?limit=50`은 정상
- Spotify 호출이 실패해도 빈 목록으로 조용히 넘어가면 "데이터가 없다"로 보인다 — 400/403은 원인이 코드(파라미터·엔드포인트)인지 먼저 확인 (2026-12-03)
- Spotify가 제공하지 않는 아티스트 정보는 키 없는 공개 API로 보충: 장르 = MusicBrainz 태그, 비슷한 아티스트 = Deezer `/artist/{id}/related`. 이름 검색 기반이라 정확히 일치할 때만 사용. Deezer 인기 곡(`/top`)은 호출 지역 카탈로그에 좌우돼 부적합 (2026-12-03)
- 인기 곡 순위가 꼭 필요해지면 Last.fm(`artist.getTopTracks`, API 키 필요)이 후보 (2026-12-03)

### Next.js / React 패턴

- Server Component에서 `ssr: false` 사용 불가 — `"use client"` 컴포넌트는 이미 클라이언트 렌더링
- React Strict Mode OFF가 개발 시 API 호출 2배 방지에 효과적
- `requestAnimationFrame` + state update → 무한루프 위험 — ref로 분리 필수
- Turbopack 환경에서 Node.js 코어 모듈(`fs`) import 금지
- Next 16에서 `next lint` 제거 + ESLint 10은 `.eslintrc.json` 미지원 → `eslint.config.mjs`(flat config) + `eslint .` 사용 (2026-12-03)
- eslint-plugin-react-hooks v7의 React Compiler 규칙(set-state-in-effect 등)은 기존 코드 44건에 걸려 warn으로 운용, 점진 정리 (2026-12-03)
- 유저 토큰을 붙여 fetch하는 URL은 호스트·경로를 반드시 검증 — `?after=`로 받은 Spotify `next` URL을 그대로 fetch해 토큰이 외부로 나갈 수 있었음 (2026-12-03)
- 서버 캐시 키는 email이 아닌 spotifyId 기준 + 유저별 데이터는 키에 유저 포함 (email은 빈 문자열일 수 있음) (2026-12-03)
- 트랙 종료 감지는 rAF에 두지 않는다 — 백그라운드 탭에서 rAF가 멈춰 다음 곡으로 넘어가지 못함. 타이머 + SDK 상태 이벤트 사용 (2026-12-03)
- interval을 거는 effect의 deps에 자주 바뀌는 값(progress 등)을 넣으면 타이머가 영원히 만료되지 않음 → ref로 최신 값 참조 (2026-12-03)
- Bearer fallback(모바일용)은 Spotify에 토큰 발급 앱 확인 수단이 없어 타 앱 토큰을 구분할 수 없음 — 근본 해결은 자체 세션 토큰 (2026-12-03)
- SW 오프라인 폴백은 레이아웃을 거치지 않는 정적 HTML로 — 레이아웃 경유 HTML에는 세션(accessToken)이 직렬화되어 캐시에 남음 (2026-12-03)
- 인메모리 rate limit/캐시는 서버리스에서 인스턴스별 — 엄격한 한도가 필요하면 외부 저장소 필요 (2026-12-03)
- 깨끗한 체크아웃에서 `tsc --noEmit`은 `next typegen`을 먼저 돌려야 통과 — `next-env.d.ts`(svg 등 정적 import 타입)가 gitignore 대상 (2026-12-03)
- 훅은 early return보다 위에서 호출 — for-you 페이지에서 조건부 훅 호출이 lint 깨진 동안 방치돼 있었음 (2026-12-03)
- 조회 실패와 "값 없음"을 구분한다 — preferences GET 500을 온보딩 미완료로 처리해 DB 장애 때 온보딩이 매번 다시 떴음. localStorage 플래그가 서버 저장 실패를 오래 가리고 있었음 (2026-12-03)
- `querySrv ENOTFOUND`는 코드 문제가 아니라 Atlas 클러스터 호스트 자체가 DNS에 없다는 뜻 (삭제됐거나 연결 문자열이 틀림) — Vercel 환경 변수 쪽에서 해결 (2026-12-03)
- DB를 Supabase Postgres로 전환 (2026-12-03): 서버리스에서는 Transaction pooler(6543)로 접속하고 `prepare: false` 필요. pooler에서는 세션 설정(`search_path`)이 유지되지 않으므로 테이블은 `moodify.` 스키마를 명시해 호출
- Supabase는 public 스키마를 anon 키로 API에 노출하므로, 서버 전용 테이블은 별도 스키마 + RLS 활성화(정책 없음)로 둔다 (2026-12-03)
- Mongo의 `$addToSet`/`$pull`/조건부 `updateOne`은 Postgres에서 "조건을 where에 넣은 단일 UPDATE" 또는 "트랜잭션 + `select ... for update`"로 옮긴다. TTL 인덱스는 없으므로 조회 필터 + 주기적 삭제로 대체 (2026-12-03)
- Vercel 함수 기본 리전은 `iad1`(미국 동부) — 사용자와 DB가 서울이면 요청마다 태평양을 왕복한다. `x-vercel-id` 헤더(`엣지::함수`)로 확인하고 `vercel.json`의 `regions`로 DB와 같은 리전에 둔다 (2026-12-03)
- 런타임 로그의 `region=icn1`은 요청을 받은 엣지 리전이지 함수 실행 리전이 아니다 (2026-12-03)
- 루트 레이아웃이 세션을 읽어 모든 라우트가 동적이므로, `<Link>` 기본 프리페치는 링크마다 함수 호출을 만든다. 목록형 상세 링크는 `prefetch={false}` (2026-12-03)

### 의존성 (2026-12-18)

- typescript는 `<6.1.0`까지만 올린다 — typescript-eslint 8.76.0의 peer 범위. TS 7을 설치하면 `npm run lint`가 바로 오류로 종료된다. 지원되면 `.github/dependabot.yml`의 ignore 제거
- TypeScript 6은 `@types/*`를 자동으로 불러오지 않는다(`types` 기본값이 빈 목록). 전역 타입 패키지를 추가하면 `tsconfig.json`의 `types`에도 적어야 한다 — 현재 `node`, `spotify-web-playback-sdk`
- `@types/node` 메이저는 런타임(Vercel·CI 모두 Node 24)보다 앞서 올리지 않는다 — 런타임에 없는 API가 타입 검사를 통과할 수 있음

### 캐시 전략

- 서버 메모리 캐시는 인스턴스별·배포 시 초기화 — Spotify 호출이 많은 결과는 `moodify.api_cache`에도 저장(`getSharedCache`/`setSharedCache`). DB 캐시는 실패해도 요청을 막지 않게 한다 (2026-12-03)

- 사용자가 바꾸는 데이터(플레이리스트 목록·상세)는 `invalidateCache`만으로 부족 — 다른 인스턴스의 메모리 캐시는 남는다. 변경 시각을 쿠키로 남기고 그 이전에 만든 캐시는 쓰지 않는다 (`playlistDirty.ts`, 2026-12-03)
- Spotify `/me/playlists`의 곡 수는 곡 추가 후 1분 넘게 옛 값 — 방금 바꾼 플레이리스트는 `/playlists/{id}?fields=items.total`로 따로 확인 (2026-12-03)
- 외부 보충 정보가 빠진 결과를 긴 TTL로 캐시하지 않는다 (일시 실패가 6시간 고정됨)
- localStorage + 서버 DB 이중 저장으로 서버 실패에도 즉시 복원
- sessionStorage CACHE_VERSION으로 배포 시 자동 캐시 무효화
- Preferences API는 모듈 레벨 Promise 공유로 다중 호출 통합

---
