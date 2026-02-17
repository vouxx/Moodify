# 진행 로그

## Phase 1: 프로젝트 기반 정리 ✅

### 2026-02-17 - 워크플로우 적용 + 명세 작성 + 기반 정리

**생성/수정 파일**:
- `CLAUDE.md`, `docs/*` - 워크플로우 + 문서
- `src/app/layout.tsx` - 메타데이터 Moodify 변경, PlayerProvider 추가
- `src/lib/auth.ts` - auth.js → TypeScript 변환
- `src/types/next-auth.d.ts` - NextAuth 타입 확장
- `next.config.mjs` - 이미지 도메인 추가
- `.env` - OPENWEATHERMAP_API_KEY 추가

## Phase 2: API 레이어 ✅

### 2026-02-17 - Spotify + Weather API 유틸 + 매핑 로직

**생성 파일**:
- `src/lib/spotify.ts` - Spotify API (장르, 추천, 포맷)
- `src/lib/weather.ts` - OpenWeatherMap API (날씨 조회)
- `src/lib/recommend.ts` - 조건→장르 매핑
- `src/app/api/recommendations/route.ts` - 추천 API 라우트
- `src/app/api/weather/route.ts` - 날씨 API 라우트

## Phase 3: 추천 UI ✅

### 2026-02-17 - 메인 페이지 + 사이드바 UI

**생성/수정 파일**:
- `src/components/recommend/MoodSelector.tsx`
- `src/components/recommend/FeelingSelector.tsx`
- `src/components/recommend/WeatherBadge.tsx`
- `src/components/recommend/TrackList.tsx`
- `src/app/page.tsx`
- `src/layout/RightSide.tsx`

## Phase 4: 플레이어 연동 ✅

### 2026-02-17 - PlayerContext + 컴포넌트 연결

**생성/수정 파일**:
- `src/lib/playerContext.tsx` - 플레이어 상태 관리 Context
- `src/components/nowPlayingInfoPanel/PlayingAlbumCover.tsx`
- `src/components/nowPlayingInfoPanel/PlayingTrackInfo.tsx`
- `src/components/nowPlayingTrackPanel/NowPlayingTrackBar.tsx`
- `src/components/button/PlayPause.tsx`
- `src/components/button/Backward.tsx`
- `src/components/button/Foward.tsx`
- `src/components/button/Shuffle.tsx`
- `src/components/button/Repeat.tsx`
- `src/components/button/Volume.tsx`
- `src/components/bar/VolumeBar.tsx`

## Phase 5: 마무리 ✅

### 2026-02-17 - 반응형 + 에러 핸들링 + 패키지 최신화

**반응형 대응**:
- `src/app/layout.tsx` - 모바일: 메인 풀너비, 태블릿: +LeftSide, 데스크탑: +RightSide
- `src/layout/Player.tsx` - 모바일 컨트롤 간소화
- `src/layout/LeftSide.tsx` - 고정 너비 240px
- `src/layout/Header.tsx` - 모바일 네비 화살표 숨김
- `src/components/recommend/TrackList.tsx` - 모바일 duration 숨김

**에러 핸들링**:
- `src/app/page.tsx` - 401/500/네트워크/빈결과 에러 메시지, 세션 로딩 스피너, 초기화 버튼
- `src/components/recommend/TrackList.tsx` - preview_url 없는 트랙 비활성화

**패키지 최신화**:
- Next.js 14.2.3 → 16.1.6
- React 18 → 19
- Tailwind 3.4.1 → 4.1.18 (CSS @theme 마이그레이션)
- 전체 dependencies 최신 버전
- npm audit: 취약점 0개

## Phase 6: 10대 기능 확장 ✅

### 2026-02-17 - F10. MongoDB 기반

**생성 파일**:
- `src/lib/mongodb.ts` - MongoClient 싱글턴 (HMR 대응 global 패턴, lazy rejection)
- `src/types/user.ts` - UserPreferences 인터페이스
- `src/app/api/user/preferences/route.ts` - GET/PUT 유저 설정

### 2026-02-17 - F1. 검색

**생성 파일**:
- `src/app/api/search/route.ts` - Spotify Search API 프록시 (track, artist, album, playlist)
- `src/lib/useSearch.ts` - 검색 상태/디바운스/히스토리 관리 훅
- `src/components/search/SearchBar.tsx` - Header 검색바 + 드롭다운 + Ctrl+K + 최근 검색
- `src/components/search/SearchResults.tsx` - 카테고리 탭 결과 (전체/트랙/아티스트/앨범/플레이리스트)
- `src/app/search/page.tsx` - 검색 결과 페이지 (Suspense 래핑)

**수정 파일**:
- `src/layout/Header.tsx` - SearchBar 추가
- `src/components/menu/NavigationMenu.tsx` - "검색" 링크 추가

### 2026-02-17 - F5. 공유

**생성 파일**:
- `src/components/button/Share.tsx` - Web Share API + clipboard 폴백
- `src/components/common/Toast.tsx` - ToastProvider Context + 토스트 알림 UI

**수정 파일**:
- `src/components/nowPlayingInfoPanel/PlayingTrackButtons.tsx` - Share 버튼 추가
- `src/app/layout.tsx` - ToastProvider 래핑

### 2026-02-17 - F2. 최근 재생 기반 추천

**생성 파일**:
- `src/app/api/recently-played-recommendations/route.ts` - 최근 재생 → 장르 추출 → 추천
- `src/components/recommend/RecentlyPlayedRecommendations.tsx` - 수평 스크롤 카드

### 2026-02-17 - F6. 통계 대시보드

**생성 파일**:
- `src/app/api/stats/top-tracks/route.ts` - 탑 트랙 API
- `src/app/api/stats/top-artists/route.ts` - 탑 아티스트 API
- `src/app/stats/page.tsx` - 통계 대시보드 페이지
- `src/components/stats/TimeRangeSelector.tsx` - 기간 선택 (4주/6개월/전체)
- `src/components/stats/TopTracksList.tsx` - 탑 트랙 목록
- `src/components/stats/TopArtistsList.tsx` - 탑 아티스트 그리드
- `src/components/stats/GenreChart.tsx` - 장르 분포 CSS 바 차트

**수정 파일**:
- `src/components/menu/NavigationMenu.tsx` - "통계" 링크 추가

### 2026-02-17 - F3. 다크/라이트 테마

**생성 파일**:
- `src/lib/themeContext.tsx` - ThemeProvider (localStorage 영속화)
- `src/components/button/ThemeToggle.tsx` - 해/달 아이콘 토글 버튼

**수정 파일**:
- `src/app/globals.css` - `html.light` CSS 변수 오버라이드 추가
- `src/app/layout.tsx` - ThemeProvider 래핑
- `src/layout/Header.tsx` - ThemeToggle 버튼 추가

### 2026-02-17 - F4. 플레이리스트 CRUD

**생성 파일**:
- `src/app/api/playlists/create/route.ts` - POST 플레이리스트 생성
- `src/app/api/playlists/[id]/tracks/route.ts` - POST/DELETE 트랙 추가/제거
- `src/app/api/playlists/[id]/edit/route.ts` - PUT 이름/설명 수정
- `src/components/playlist/CreatePlaylistModal.tsx` - 생성 모달
- `src/components/playlist/AddToPlaylistMenu.tsx` - 플레이리스트 선택 드롭다운
- `src/components/playlist/SaveAsPlaylistButton.tsx` - "플레이리스트로 저장" 버튼

**수정 파일**:
- `src/lib/auth.ts` - scope에 `playlist-modify-public playlist-modify-private` 추가
- `src/components/menu/LibraryMenu.tsx` - "새 플레이리스트" (+) 버튼 + CreatePlaylistModal
- `src/app/page.tsx` - 추천 결과에 SaveAsPlaylistButton 추가

### 2026-02-17 - F8. AI 자동 무드 감지

**생성 파일**:
- `src/lib/autoMood.ts` - 규칙 기반 자동 무드 감지 (시간대 + 날씨)
- `src/components/recommend/AutoMoodToggle.tsx` - 자동 추천 모드 토글
- `src/app/api/auto-recommend/route.ts` - 시간+날씨+최근 트랙 조합 추천 API

**수정 파일**:
- `src/app/page.tsx` - 자동/수동 모드 탭 통합

### 2026-02-17 - F7. 크로스페이드

**생성 파일**:
- `src/lib/useCrossfade.ts` - requestAnimationFrame 볼륨 램프 훅
- `src/components/settings/CrossfadeSlider.tsx` - 크로스페이드 시간 설정 (0~12초)

**수정 파일**:
- `src/lib/playerContext.tsx` - `crossfadeDuration` 상태 + `setCrossfadeDuration` 추가
- `src/components/playbackControlPanel/PlaybackControl.tsx` - CrossfadeSlider 추가

### 2026-02-17 - F9. 같이 듣기

**생성 파일**:
- `src/types/room.ts` - ListeningRoom 인터페이스
- `src/app/api/rooms/route.ts` - POST 방 생성, GET 방 목록
- `src/app/api/rooms/[code]/route.ts` - GET/PUT/DELETE 방 관리
- `src/app/api/rooms/[code]/join/route.ts` - POST 참여
- `src/lib/useListeningRoom.ts` - 방 동기화 훅 (5초 폴링)
- `src/components/social/RoomStatus.tsx` - 참여자 목록 + 동기화 상태
- `src/app/listen-together/page.tsx` - 방 생성/참여 UI
- `src/app/listen-together/[code]/page.tsx` - 방 뷰 (동기화 재생)

**수정 파일**:
- `src/components/menu/NavigationMenu.tsx` - "같이 듣기" 링크 추가

### 빌드 에러 수정:
- `src/components/visualizer/VisualizerOverlay.tsx` - `@ts-expect-error` → `as any` 캐스트, 잘못된 props 수정
- `src/lib/mongodb.ts` - 모듈 레벨 throw → lazy rejection Promise 패턴

## Phase 7: 홈 페이지 재구성 ✅

### 2026-02-17 - AI 무드 중심 홈 + 나를 위한 추천 페이지 분리

**수정 파일**:
- `src/app/page.tsx` - AI 무드 추천 중심 재구성 (자동/수동 모드 탭, "나를 위한 추천" 링크)
- `src/components/menu/NavigationMenu.tsx` - "나를 위한 추천" (`/for-you`) 링크 추가

**생성 파일**:
- `src/app/for-you/page.tsx` - 나를 위한 추천 페이지 (RecentlyPlayed + RecentlyPlayedRecommendations + GenreRecommendations)

**빌드 확인**: `npm run build` 성공 (37개 라우트)

## Phase 8: UX 개선 ✅

### 2026-02-17 - 유저 설정 동기화 + 재생 로직 개선

**수정 파일**:
- `src/types/user.ts` - UserPreferences에 `shuffle`, `repeat` 필드 추가
- `src/app/api/user/preferences/route.ts` - shuffle/repeat 읽기/쓰기 추가
- `src/lib/playerContext.tsx` - MongoDB 설정 로드/저장, playId 트리거 방식, 큐 회전 로직
- `src/layout/Header.tsx` - 뒤로가기/앞으로가기 `router.back()`/`router.forward()` 연결
- `src/app/page.tsx` - 추천 fetch 시 `loadQueue` 호출 제거

**주요 변경**:
- 셔플/반복/볼륨/크로스페이드 설정을 MongoDB에 저장 → 기기 간 동기화
- 재생 트리거를 `queue` 의존에서 `playId` 카운터로 분리 → 페이지 이동 시 자동 재생 방지
- 트랙 클릭 시 큐 회전: 13번 클릭 → [13,14,...,20,1,...,12] 순서
- 추천 결과 fetch 시 글로벌 큐 미변경 → 오른쪽 패널 기존 큐 유지
- 설정 로드 완료 후 500ms 뒤 저장 활성화 (초기값 덮어쓰기 방지)

## Phase 9: Moody AI 캐릭터 + 퀴즈 추천 ✅

### 2026-02-17 - Moody 캐릭터 브랜딩 + 퀴즈 시스템 + Gemini AI

**생성 파일**:
- `src/lib/moodyQuiz.ts` - 퀴즈 질문 5개 정의, QuizAnswer 타입, 규칙 기반 mood/feeling 매핑, Moody 코멘트 생성
- `src/components/recommend/MoodyQuiz.tsx` - 5단계 퀴즈 UI (진행바, 뒤로가기, 리셋, AI 분석 로딩)
- `src/app/api/moody-analyze/route.ts` - Gemini 2.0 Flash API 호출, JSON 파싱, mood/feeling 유효성 검증

**수정 파일**:
- `src/app/page.tsx` - 3모드 탭 (auto/quiz/manual), MoodyQuiz 통합, 날씨 배지 제거, "Moody" 브랜딩
- `src/app/for-you/page.tsx` - "AI 무드 추천" → "Moody 추천" 브랜딩 변경
- `src/lib/autoMood.ts` - reason 텍스트를 Moody 캐릭터 말투로 변경
- `.env` - GEMINI_API_KEY 추가

**주요 변경**:
- "AI"를 "Moody"라는 캐릭터로 의인화 — 사용자와 친근한 대화 느낌
- 퀴즈 5문항: 하루 어땠어? → 지금 뭐 해? → 에너지 → 분위기 → 새로운/익숙한 곡
- Gemini Flash로 퀴즈 분석 → mood/feeling/genres/comment JSON 응답
- AI 실패 시 규칙 기반 폴백 자동 전환 (무중단)
- 퀴즈 탭: amber/orange 그라데이션 스타일

## Phase 10: UI/UX 디자인 개선 ✅

### 2026-02-18 - 시작화면 + 로고 + 폰트 정리 + PiP 리디자인

**수정 파일**:
- `src/app/globals.css` - blob 애니메이션 강화 (10~14초 주기, 이동범위 15~30vh), 그라디언트 텍스트 애니메이션, 등장 애니메이션 keyframes
- `src/components/common/LandingScreen.tsx` - Moodify 그라디언트 타이틀, 등장 모션 (landing-enter-1~4), 강약중강약 레이아웃
- `src/static/img/logo.svg` - Moody 글로우 링 SVG (그라디언트 Rose→Pink→Serenity, 4초 회전)
- `src/components/menu/NavigationMenu.tsx` - 새 로고 + "Moodify" 그라디언트 텍스트 (text-xl)
- `src/components/menu/LibraryItems.tsx` - 플레이리스트명 text-base → text-sm
- `src/components/recommend/RecentlyPlayedRecommendations.tsx` - text-[10px] → text-xs
- `src/components/recommend/RecentlyPlayed.tsx` - text-[10px] → text-xs
- `src/components/recommend/GenreRecommendations.tsx` - text-[10px] → text-xs
- `src/components/recommend/NowPlayingQueue.tsx` - text-[10px]/[11px]/[12px] → text-xs
- `src/app/for-you/page.tsx` - 헤더 text-xl/2xl → text-2xl/3xl, 서브텍스트 text-sm
- `src/app/stats/page.tsx` - 헤더 text-xl/2xl → text-2xl/3xl, 서브텍스트 text-sm
- `src/app/listen-together/page.tsx` - 헤더 text-xl/2xl → text-2xl/3xl, 서브텍스트 text-sm
- `src/app/listen-together/[code]/page.tsx` - 헤더 text-xl → text-2xl/3xl
- `src/components/stats/TimeRangeSelector.tsx` - 선택 상태 bg-white text-black → bg-accent text-white
- `src/components/button/Pip.tsx` - 앨범 커버 풀사이즈 + 호버 오버레이 + 글라스 컨트롤

**주요 변경**:
- 시작화면 배경 blob: 24~32초 → 10~14초, 이동범위 2~3배 확대, keyframe 3단계 → 4단계
- 로고: Spotify 아이콘 → Moody 글로우 링 (프로젝트 컬러 그라디언트 + 회전 애니메이션)
- 폰트 계층 통일: 페이지 제목(2xl/3xl) → 섹션 헤더(lg) → 본문(sm) → 보조(xs)
- PiP: 가로형 카드 → 정사각형 앨범 커버 풀사이즈 + 호버 시 오버레이 UI

---

## 5-Question Reboot Check

| # | 질문 | 답변 |
|---|------|------|
| 1 | 현재 어느 단계인가? | Phase 10 완료 (UI/UX 디자인 개선) |
| 2 | 다음에 할 일은? | 사용자 요청에 따라 추가 기능 또는 개선 |
| 3 | 목표는? | Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트 |
| 4 | 지금까지 배운 것? | playId 트리거 패턴, MongoDB 동기화 디바운스, Gemini Flash API JSON 파싱, AI 폴백 패턴, Document PiP API 커스텀 UI |
| 5 | 완료한 작업은? | Phase 1~10 전체 완료 (기반→API→UI→플레이어→마무리→10대기능→홈재구성→UX개선→Moody AI→디자인개선) |
