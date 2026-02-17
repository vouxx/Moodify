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

## 에러 기록

| 날짜 | 에러 | 원인 | 해결 |
|------|------|------|------|
| 2026-02-17 | VisualizerOverlay `@ts-expect-error` unused | TS가 `getDisplayMedia` 타입 인식 | `as any` 캐스트로 변경 |
| 2026-02-17 | VisualizerOverlay wrong props | `analyser`, `barCount` prop 없음 | `lineCount` prop으로 수정 |
| 2026-02-17 | MongoDB build failure | 모듈 레벨 throw | lazy rejection Promise 패턴 적용 |
| 2026-02-17 | Linter가 MdExplore import 제거 | 미사용 import auto-fix | NavigationMenu에서 browse 링크 제거 |
