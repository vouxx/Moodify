# Progress Log

> **각 단계를 완료하거나 문제가 발생하면 업데이트하세요.**

<!-- 시간순 작업 기록. tasks.md보다 상세. -->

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

## Phase 11: Liquid Glass 리디자인 ✅

### 2026-02-18 - Apple Liquid Glass 스타일 전체 적용

**수정 파일**:
- `src/app/globals.css` — CSS 변수 반투명화, `.glass-panel`/`.glass-player` 유틸리티, 다크 모드 body 5레이어 그라데이션
- `src/app/layout.tsx` — 레이아웃 간격 p-1.5 + gap-1.5
- `src/layout/LeftSide.tsx` — glass-panel 적용, 리사이즈 핸들 radius 내 제한
- `src/components/common/DynamicBackground.tsx` — glass-panel + pb-5
- `src/layout/RightSidePanel.tsx` — glass-panel, 폭 280→320px
- `src/layout/Player.tsx` — glass-player, 트랙 정보 영역 확장
- `src/components/menu/NavigationMenu.tsx` — bg-surface 제거 (이중 유리 방지)
- `src/components/menu/LibraryMenu.tsx` — 배경 제거, 컬러 통일, 접기 토글 slide-in
- `src/components/menu/LibraryItems.tsx` — hover:bg-white/5, text-lightgray
- `src/components/menu/UserMenu.tsx` — glass-panel 드롭다운 + 애니메이션
- `src/components/button/Shuffle.tsx`, `Repeat.tsx`, `Like.tsx`, `Lyrics.tsx`, `PlayList.tsx`, `DeviceConnect.tsx` — active 상태 text-pink
- `src/components/stats/TopTracksList.tsx`, `src/components/recommend/RecentlyPlayed.tsx` — now-playing indicator
- `src/app/artist/[id]/page.tsx`, `album/[id]/page.tsx`, `PlaylistTrackTable.tsx`, `NowPlayingQueue.tsx`, `TrackList.tsx` — text-accent → text-pink

## Phase 12: Spotify API 429 대응 + 호출 구조 최적화 ✅

### 2026-02-18 - spotifyFetch 직렬 큐 + 통합 엔드포인트

**수정 파일 (API 라우트 — spotifyFetch 적용)**:
- `src/lib/spotify.ts` — `spotifyFetch` 직렬 큐 + 429 재시도, `getRecommendations`도 적용
- `src/lib/auth.ts` — debug: true → false
- `src/app/api/playlists/route.ts` — spotifyFetch + 429 graceful (retry: true)
- `src/app/api/artists/[id]/route.ts` — spotifyFetch
- `src/app/api/albums/[id]/route.ts` — spotifyFetch
- `src/app/api/recently-played/route.ts` — spotifyFetch + 수동 429 제거
- `src/app/api/search/route.ts` — spotifyFetch
- `src/app/api/stats/top-tracks/route.ts` — spotifyFetch
- `src/app/api/stats/top-artists/route.ts` — spotifyFetch
- `src/app/api/top-genres/route.ts` — spotifyFetch + 불필요한 artists?ids= 제거
- `src/app/api/tracks/like/route.ts` — spotifyFetch
- `src/app/api/playlists/[id]/route.ts` — spotifyFetch + 수동 429 제거
- `src/app/api/playlists/[id]/tracks/route.ts` — spotifyFetch
- `src/app/api/recently-played-recommendations/route.ts` — spotifyFetch + 5분 캐시
- `src/app/api/audio-features/[id]/route.ts` — spotifyFetch
- `src/app/api/genre-recommendations/route.ts` — spotifyFetch + 10분 캐시
- `src/app/api/playlists/create/route.ts` — spotifyFetch
- `src/app/api/playlists/[id]/edit/route.ts` — spotifyFetch

**수정 파일 (React Strict Mode AbortController 수정)**:
- `src/components/menu/LibraryMenu.tsx` — cancelled 플래그 + 클라이언트 재시도
- `src/app/album/[id]/page.tsx` — cancelled 플래그
- `src/components/recommend/RecentlyPlayed.tsx` — cancelled 플래그
- `src/components/recommend/GenreRecommendations.tsx` — cancelled 플래그
- `src/components/recommend/RecentlyPlayedRecommendations.tsx` — cancelled 플래그
- `src/components/lyrics/LyricsPanel.tsx` — cancelledRef
- `src/lib/playerContext.tsx` — cancelled 플래그
- `src/app/playlist/[id]/page.tsx` — cancelled 플래그

**생성 파일 (통합 엔드포인트)**:
- `src/types/forYou.ts` — ForYouData, ForYouSectionWithTracks 타입
- `src/app/api/for-you/route.ts` — 통합 API (recently-played + top-artists + genre search)

**수정 파일 (for-you 페이지 리팩터링)**:
- `src/app/for-you/page.tsx` — 단일 fetch + props 전달
- `src/components/recommend/RecentlyPlayed.tsx` — fetch 제거, props 방식
- `src/components/recommend/GenreRecommendations.tsx` — 2단계 fetch 제거, props 방식
- `src/components/recommend/RecentlyPlayedRecommendations.tsx` — fetch 제거, props 방식

**주요 변경**:
- For-you 페이지: Spotify API 14회 → 5~7회 (50% 감소), 5분 캐시 시 0회
- 클라이언트 → 서버 요청: 7+건 → 1건 (/api/for-you)
- `me/top/artists`가 이미 genres 포함 → artists?ids= 배치 호출 불필요 (1 호출 절약)
- 중복 recently-played 호출 제거 (2→1)

## Phase 13: UX 폴리싱 + API 안정화 ✅

### 2026-02-18 - 시작화면 + 아바타 + 홈 레이아웃 + API 수정 + 마퀴 + 패딩

**수정 파일**:
- `src/components/common/LandingScreen.tsx` — 문구 Spotify 언급, h1/span 분리 (그라디언트 animation 충돌 해결)
- `src/components/common/MoodyAvatar.tsx` — dot 2.6배, glow 축소, 컨테이너 크기 2*r+dot
- `src/app/page.tsx` — 로그인 홈 레이아웃 재정비 (flex column, my-auto, 요소 순서)
- `src/app/api/artists/[id]/route.ts` — top-tracks 403 Search API 폴백, albums limit 제거, 5분 캐시
- `src/app/api/albums/[id]/route.ts` — 5분 서버 캐시 추가
- `src/app/artist/[id]/page.tsx` — 재생 버튼 제거, sessionStorage 캐시
- `src/app/album/[id]/page.tsx` — sessionStorage 캐시
- `src/app/stats/page.tsx` — sessionStorage 캐시 (time range별)
- `next.config.mjs` — reactStrictMode: false
- `src/lib/spotify.ts` — 재시도 3→2, 대기 상한 5s→3s, exhausted시 synthetic 429
- `src/app/api/playlists/route.ts` — spotifyFetch 큐에서 분리 (direct fetch)
- `src/components/menu/LibraryMenu.tsx` — 재시도 5→1, sessionStorage 캐시 우선, 패딩 부모 위임
- `src/components/artist/ArtistAlbumGrid.tsx` — bg-[#181818] → bg-white/5, text-white 제거
- `src/components/nowPlayingInfoPanel/PlayingTrackInfo.tsx` — MarqueeText 적용 (always, key prop)
- `src/components/recommend/NowPlayingQueue.tsx` — MarqueeText 제거 (truncate 복원)
- `src/app/globals.css` — marquee-bounce keyframes, marquee-container/content/active 클래스
- `src/layout/LeftSide.tsx` — 부모에 pl-3 pr-3 py-4 패딩 통일
- `src/layout/RightSide.tsx` — pl-3 pr-4 py-4 패딩
- `src/app/layout.tsx` — 컨텐츠 영역 px-4 md:px-8 py-4
- `src/components/menu/NavigationMenu.tsx` — 개별 패딩 제거 (부모 위임)
- `src/components/stats/TopTracksList.tsx` — slice 20→50
- `src/components/stats/TopArtistsList.tsx` — slice 15→50
- `src/components/artist/ArtistHeader.tsx` — 팔로워 수 제거

**생성 파일**:
- `src/components/common/MarqueeText.tsx` — 바운스 스크롤 컴포넌트 (overflow 감지, 거리 비례 duration, always/hover 모드)

**주요 변경**:
- 아티스트 페이지 실제 원인: 429가 아니라 top-tracks 403 + albums 400 (개발모드 API 제한)
- React Strict Mode OFF → 모든 useEffect 2회 실행 방지 → API 호출 절반
- Playlists fetch를 직렬 큐에서 분리 → 다른 API 15초+ 블로킹 해소
- MarqueeText: CSS animation 충돌, ResizeObserver 재계산 루프, children JSX 참조 변경 등 여러 이슈 해결
- 패널 패딩 통일: 왼쪽/컨텐츠/오른쪽 각각 py-4, 좌우는 패널별 12~32px

## Phase 14: 코드 최적화 + 리팩토링 ✅

### 2026-02-18 - 성능 최적화 + 유틸 추출 + API 정리 + 타입 안전성

**생성 파일**:
- `src/lib/utils.ts` — 공통 유틸리티 (shuffle, getAlbumImage, calcGenreDistribution)

**수정 파일 (성능 최적화)**:
- `next.config.mjs` — image formats avif/webp, optimizePackageImports react-icons
- `src/app/layout.tsx` — FullscreenPlayer, KeyboardShortcuts dynamic import
- `src/app/page.tsx` — MoodyQuiz, MoodyOnboarding, MoodyPreferences dynamic import, analyzeAndRecommend 통합 (599→536줄)
- `src/components/menu/LibraryItems.tsx` — React.memo
- `src/components/recommend/NowPlayingQueue.tsx` — SortableQueueItem memo, getAlbumImage 적용

**수정 파일 (유틸 교체)**:
- `src/app/api/for-you/route.ts` — shuffle import, topArtists 타입 정의
- `src/lib/spotify.ts` — inline shuffle → import shuffle
- `src/app/api/stats/top-artists/route.ts` — calcGenreDistribution + 5분 캐시
- `src/app/api/stats/top-tracks/route.ts` — 5분 캐시 추가
- `src/app/api/top-genres/route.ts` — calcGenreDistribution
- `src/app/api/recently-played-recommendations/route.ts` — calcGenreDistribution
- `src/components/stats/TopTracksList.tsx` — getAlbumImage
- `src/components/recommend/TrackList.tsx` — getAlbumImage
- `src/components/search/SearchResults.tsx` — getAlbumImage, any 타입 제거
- `src/components/search/SearchBar.tsx` — getAlbumImage, SearchTrack 타입 적용

**수정 파일 (API 안전성)**:
- `src/lib/cache.ts` — LRU 제한 (MAX_ENTRIES 100, Map 순서 기반)
- `src/app/api/tracks/like/route.ts` — PUT/DELETE try-catch 추가

**수정 파일 (타입 안전성)**:
- `src/lib/useSearch.ts` — SearchTrack/SearchArtist/SearchAlbum/SearchPlaylist 타입 정의, catch any 제거
- `src/app/stats/page.tsx` — result 타입 정의

**수정 파일 (CSS 정리)**:
- `src/app/globals.css` — 미사용 moody-float, pulse-glow keyframes 제거

**주요 변경**:
- 중복 shuffle 3곳 → `utils.ts` 1곳으로 통일
- 중복 장르 분포 계산 4곳 → `calcGenreDistribution` 통일
- 앨범 이미지 추출 7곳 → `getAlbumImage` 통일
- 통계 API 캐시 추가 (5분 TTL, key에 time_range 포함)
- 캐시 LRU 제한으로 메모리 누수 방지
- SearchResults `any[]` → 4개 타입 인터페이스 정의
- `ssr: false`는 서버 컴포넌트에서 사용 불가 (Next.js 16 제한)

## Phase 15: 레거시 정리 + API 호출 최적화 ✅

### 2026-02-18 - 버그 수정 + 레거시 정리 + 의존성 최신화 + API 최적화

**삭제 파일**:
- `src/lib/token.ts` — NextAuth 대체, axios 유일 사용처
- `src/lib/getProfile.js` — NextAuth session 대체
- `src/lib/useCrossfade.ts` — 미사용 크로스페이드 훅
- `src/components/bar/TrackBar.tsx` — NowPlayingTrackBar 대체, console.log('test') 포함
- `src/components/bar/common/Bar.tsx` — TrackBar 전용

**수정 파일 (버그 수정)**:
- `src/app/api/playlists/[id]/route.ts` — spotifyFetch → 직접 fetch (큐 병목 해소)
- `src/lib/playerContext.tsx` — repeat "one" endHandledRef 리셋 추가, SDK 디버그 console.log 5개 제거

**수정 파일 (의존성)**:
- `package.json` — axios 제거, typescript 5.4.5 → 5.9.3
- `tsconfig.json` — allowJs 제거, target ES2017 → ES2022

**수정 파일 (API 최적화)**:
- `src/lib/spotify.ts` — 큐 딜레이 200ms → 100ms
- `src/app/api/for-you/route.ts` — 장르 검색 5-7회 → 2회 OR 결합
- `src/app/api/artists/[id]/route.ts` — artist+top-tracks 병렬화 (Promise.all), mapTrack 추출
- `src/app/api/albums/[id]/route.ts` — spotifyFetch → 직접 fetch
- `src/app/api/audio-features/[id]/route.ts` — 10분 캐시 추가
- `src/app/api/auto-recommend/route.ts` — 3분 캐시 추가
- `src/app/api/tracks/like/route.ts` — GET 1분 캐시 + PUT/DELETE 시 캐시 무효화
- `src/app/api/search/route.ts` — 30초 캐시 추가
- `src/app/api/recommendations/route.ts` — 3분 캐시 추가
- `src/app/api/top-genres/route.ts` — 디버그 console.log 2개 제거

**주요 변경**:
- for-you 첫 로드 큐 점유: 8×200ms=1.6s → 4×100ms=0.4s (75% 감소)
- artist 페이지 큐 점유: 3×200ms=0.6s → 2×100ms=0.2s (67% 감소)
- album 페이지: 큐 미사용 (캐시 있으므로 불필요)
- 5개 라우트 캐시 추가로 반복 호출 제거

## Phase 16: 플레이리스트 상세페이지 429 안정화 🔄

### 2026-02-18 - API 패턴 통일 + 서버 Retry-After

**수정 파일**:
- `src/app/api/playlists/[id]/route.ts` — 에러 처리 패턴 앨범과 통일 (HTTP 에러 직접 반환), 서버 캐시 TTL 3분→5분, 429 시 Retry-After 존중 1회 재시도 (최대 5초 cap)
- `src/app/playlist/[id]/page.tsx` — useCallback/error/retryCount 제거, useEffect 직접 사용, res.status===429 직접 체크 2회/3초 재시도, 실패 시 텍스트 메시지

**주요 변경**:
- 플레이리스트 상세페이지를 앨범 상세페이지와 동일한 구조로 통일
- 기존: 사이드바 패턴 (`200 + retry:true` 플래그) → 앨범 패턴 (HTTP 에러 상태 코드 직접)
- 서버에서 429 시 Spotify `Retry-After` 헤더만큼 대기 후 1회 재시도 추가
- 근본 원인: 이전 페이지에서 Spotify rate limit 이미 소진 → 추가 최적화 필요

## Phase 17: 직접 선택 모드 카테고리 확장 ✅

### 2026-02-18 - Mood/Feeling 확장 + Situation/Genre/Region/Decade/Tempo 추가

**생성 파일**:
- `src/components/recommend/SituationSelector.tsx` — 상황 셀렉터 (10개)
- `src/components/recommend/GenreSelector.tsx` — 장르 셀렉터 (12개)
- `src/components/recommend/RegionSelector.tsx` — 국가/지역 셀렉터 (6개)
- `src/components/recommend/DecadeSelector.tsx` — 연대 셀렉터 (7개, year:YYYY-YYYY)
- `src/components/recommend/TempoSelector.tsx` — 템포 셀렉터 (4개, BPM 매핑)

**수정 파일**:
- `src/lib/recommend.ts` — Genre/Region/Decade/Tempo 타입 + 프로필 맵 + buildRecommendationParams 확장 (genre→seed_genres 우선, region→장르태그, decade→year_range, tempo→target_tempo)
- `src/lib/spotify.ts` — year_range를 검색 쿼리에 `year:YYYY-YYYY` 필터로 반영
- `src/lib/autoMood.ts` — MOOD_LABELS/FEELING_LABELS에 확장된 10개 값 추가
- `src/app/page.tsx` — 새 셀렉터 4개 임포트 + 상태 4개 추가 (genre, region, decade, tempo) + fetchRecommendations params 전달 + goHome/switchToManual/hasSelection/초기화 버튼 반영
- `src/app/api/recommendations/route.ts` — genre/region/decade/tempo 파라미터 파싱 + 캐시키 포함 + buildRecommendationParams 전달
- `src/app/api/moody-analyze/route.ts` — Gemini 프롬프트에 확장된 mood(10개)/feeling(10개) + situation 필드 추가, 유효성 검증 배열 확장
- `src/lib/moodyQuiz.ts` — 퀴즈 답변→무드 매핑 확장 (dreamy/dark/groovy/nostalgic, lonely/sleepy/adventurous)
- `src/components/recommend/MoodSelector.tsx` — 5→10 무드 (dreamy/dark/groovy/epic/nostalgic + emoji/color)
- `src/components/recommend/FeelingSelector.tsx` — 5→10 기분 (lonely/confident/sleepy/angry/adventurous + emoji/color)

**주요 변경**:
- 직접 선택 모드: 2카테고리(분위기+기분) → 7카테고리(+상황+장르+국가+연대+템포)
- 총 선택지: 10개 → 59개
- 장르/국가 선택 시 seed_genres 앞에 삽입 (mood/feeling 장르보다 우선)
- 연대 선택 시 Spotify 검색에 `year:2020-2029` 형식 필터 추가
- 템포 선택 시 target_tempo BPM 값 설정

## Phase 18: 나를 위한 추천 5대 기능 확장 ✅

### 2026-02-18 - 숨은 명곡 + 관련 아티스트 트랙 + 리스닝 패턴 + 무드 히스토리 + 취향 리포트

**생성 파일:**
- `src/components/recommend/HiddenGems.tsx` — 숨은 명곡 수평 스크롤 섹션
- `src/components/recommend/ListeningPatterns.tsx` — 시간대별 리스닝 패턴 카드
- `src/components/recommend/MoodHistory.tsx` — 무드 히스토리 (자체 fetch, 타임라인)
- `src/lib/listeningPatterns.ts` — 시간대 분석 순수 함수 (5개 시간대, 장르 집계, 인사이트)
- `src/types/moodHistory.ts` — MoodHistoryEntry, MoodHistorySummary 타입
- `src/types/report.ts` — TasteReport, Badge 타입
- `src/app/api/mood-history/route.ts` — GET/POST 무드 히스토리 API (MongoDB)
- `src/app/api/report/route.ts` — 통합 취향 리포트 API (10분 캐시)
- `src/app/report/page.tsx` — 취향 리포트 페이지
- `src/components/report/TasteOverview.tsx` — 취향 요약 + 4개 스탯 카드
- `src/components/report/GenreDiversity.tsx` — 장르 다양성 점수 + 분포 차트
- `src/components/report/MoodProfile.tsx` — 무드 분포 차트
- `src/components/report/FunFacts.tsx` — 뱃지 그리드 (6개)

**수정 파일:**
- `src/lib/spotify.ts` — SpotifyTrack에 popularity 필드 추가, extractTrack 포함
- `src/types/forYou.ts` — hiddenGems, listeningPatterns, RelatedArtist.topTracks 추가
- `src/app/api/for-you/route.ts` — hidden gems 필터링, 관련 아티스트 트랙 검색, 리스닝 패턴 분석, limit 50 확장
- `src/components/recommend/RelatedArtists.tsx` — 아티스트 원형 + 대표곡 트랙 스크롤 + usePlayer
- `src/lib/autoMood.ts` — MOOD_LABELS, FEELING_LABELS export
- `src/app/page.tsx` — saveMoodHistory fire-and-forget POST 추가
- `src/app/for-you/page.tsx` — ListeningPatterns, MoodHistory, HiddenGems 섹션 추가
- `src/components/menu/NavigationMenu.tsx` — "취향 리포트" (/report) 링크 추가

## Phase 19: 플레이리스트 전체 트랙 로딩 + 무한 스크롤 ✅

### 2026-02-18 - 전체 트랙 fetch + 50개씩 무한 스크롤

**수정 파일**:
- `src/app/api/playlists/[id]/route.ts` — 전면 리팩터링: `findItemsArray` 제거 → `tracksObj` 폴백 체인, `fetchWithRetry` 유틸 추출, Spotify `next` URL 따라가며 전체 트랙 fetch (while loop), 수동 offset URL 403 문제 해결
- `src/components/playlist/PlaylistTrackTable.tsx` — IntersectionObserver 기반 무한 스크롤 (50개씩 렌더링), `sentinelRef` 감지 영역 + 로딩 스피너, tracks 변경 시 visibleCount 리셋

**주요 변경**:
- 플레이리스트 트랙 100개 제한 해제 → 전체 트랙 로딩 (394개 확인)
- `/playlists/{id}/tracks?offset=N` 수동 URL → 403 Forbidden 발생 → Spotify 응답의 `next` URL 사용으로 해결
- Spotify 응답 형식 다양성 대응: `data.tracks ?? data.items ?? {}` 폴백
- 프론트엔드는 50개씩 IntersectionObserver로 무한 스크롤 렌더링 (DOM 부하 분산)
- Turbopack에서 `fs` 모듈 import 시 500 에러 발견 → `console.error`로 대체

## Phase 20: 모바일 UI + Moody 개인화 + For-You 확장 + 플레이리스트 분석 ✅

### 2026-02-18 - 모바일 UI + Moody Voice + For-You 4섹션 + 플레이리스트 분석

**생성 파일 (모바일 UI)**:
- `src/components/mobile/MobileNav.tsx` — 하단 5탭 네비게이션 (홈/검색/추천/통계/보관함, 태블릿 이상 숨김)
- `src/components/mobile/MiniPlayer.tsx` — 미니 플레이어 (56px, 현재 트랙 + 재생/일시정지/다음)
- `src/components/mobile/MobileExpandedPlayer.tsx` — 풀스크린 확장 플레이어 (앨범 컬러 추출, 스와이프 닫기)
- `src/components/mobile/MobileBottomSpacer.tsx` — 하단 여백 (64px)
- `src/components/mobile/MobileLibrary.tsx` — 보관함 모달 (플레이리스트 목록 + sessionStorage 캐시)

**생성 파일 (Moody 개인화)**:
- `src/lib/moodyVoice.ts` — Moody 캐릭터 인사말 8개 함수 (getHomeGreeting, getForYouGreeting, getStatsComment, getReportGreeting, getTasteOverviewComment, getGenreDiversityComment, getMoodProfileComment, getBadgesComment), 한국어 조사 처리
- `src/hooks/useMoodyNickname.ts` — 닉네임 fetch + sessionStorage 캐시 훅
- `src/components/common/MoodyMessage.tsx` — 아바타 + 메시지 + 부제목 재사용 컴포넌트
- `src/lib/estimateMood.ts` — 장르→무드 매핑 (60+ 키워드, 10가지 무드 타입)

**생성 파일 (For-You 확장)**:
- `src/components/recommend/Rediscover.tsx` — "다시 들어볼까?" 카드 캐러셀
- `src/components/recommend/SimilarTracks.tsx` — "이 곡이 좋았다면" 유사 트랙 캐러셀
- `src/components/recommend/NewReleases.tsx` — 신곡 알림 (30일 내, NEW 뱃지, 아티스트+발매일)
- `src/components/recommend/SeasonalTracks.tsx` — 계절 추천 (봄/여름/가을/겨울 아이콘 + 장르)

**생성 파일 (플레이리스트 분석)**:
- `src/components/playlist/PlaylistAnalysis.tsx` — 상위 5 아티스트, 유니크 통계, 평균/총 시간, Moody AI 코멘트 (10+ 템플릿)
- `src/components/playlist/PlaylistRecommendations.tsx` — 상위 아티스트 기반 추천 + 바로 추가

**생성 파일 (통계)**:
- `src/components/stats/StatsOverview.tsx` — 6개 요약 카드 (플레이리스트/저장곡/청취시간/아티스트/평균길이/반복률)

**수정 파일**:
- `src/app/layout.tsx` — 모바일 컴포넌트 5개 import + 렌더링, pb-[60px] md:pb-1.5 패딩
- `src/app/for-you/page.tsx` — Rediscover, SimilarTracks, NewReleases, SeasonalTracks 통합, MoodyMessage + moodyVoice 인사말, useMoodyNickname
- `src/app/page.tsx` — getHomeGreeting + useMoodyNickname + 채팅 모드
- `src/app/playlist/[id]/page.tsx` — PlaylistAnalysis + PlaylistRecommendations 통합 (3곡 이상)
- `src/app/api/for-you/route.ts` — rediscover, similarTracks, newReleases, seasonalTracks 데이터 추가, getSeasonConfig 함수
- `src/types/forYou.ts` — NewRelease 타입, ForYouData에 rediscover, similarTracks, newReleases, seasonalTracks 필드 추가

**주요 변경**:
- 모바일 완전 대응: 데스크탑(LeftSide+Player)과 모바일(MobileNav+MiniPlayer+ExpandedPlayer) 분리
- Moody Voice: 시간대/닉네임/취향 기반 개인화 인사말 → 각 페이지 헤더에 적용
- For-You 페이지: 7섹션 → 11섹션 확장 (rediscover, similar, newReleases, seasonal 추가)
- 플레이리스트 분석: 우측 패널 탭에 분석 표시 + 하단에 스마트 추천
- `/api/for-you` 단일 엔드포인트에서 11개 섹션 데이터 통합 제공

## Phase 21: Playwright E2E 스모크 테스트 ✅

### 2026-02-18 - Playwright 설정 + 14개 스모크 테스트

**생성 파일**:
- `playwright.config.ts` — Playwright 설정 (Chromium only, `e2e/` testDir, dev 서버 자동 시작, baseURL `127.0.0.1:3000`)
- `e2e/smoke.spec.ts` — 14개 스모크 테스트 (4그룹)

**수정 파일**:
- `package.json` — `test:e2e`, `test:e2e:ui`, `test:e2e:headed` 스크립트 추가
- `.gitignore` — `/playwright-report/`, `/blob-report/` 추가

**테스트 구성 (14개)**:
| 그룹 | 테스트 수 | 내용 |
|------|-----------|------|
| Build verification | 1 | `next build` 성공 확인 (timeout 180s) |
| Unauthenticated page loading | 9 | `/`, `/for-you`, `/search`, `/report`, `/listen-together`, `/playlist/test-id`, `/artist/test-id`, `/album/test-id`, `/signin` — HTTP 200 + "Moodify" 텍스트 + "시작하기" 버튼 visible + console error 없음 |
| /stats route | 1 | `/stats` HTTP 200 + LandingScreen 확인 |
| DOM structure | 3 | 타이틀 "Moodify", `<html lang="ko">`, pageerror 없음 |

**주요 발견**:
- 비로그인 시 layout.tsx가 `<LandingScreen />`을 렌더링하므로 모든 라우트에서 동일한 UI
- `/stats`의 `redirect("/report")`는 비로그인 시 실행되지 않음 (page 컴포넌트가 렌더링되지 않으므로)
- NextAuth 세션 fetch 에러는 필터링하여 false positive 방지

**결과**: 14/14 통과 (22.5s)

## Phase 22: 문서화 업데이트 ✅

### 2026-02-18 - 전체 docs + README.md 최신화

**수정 파일**:
- `docs/spec.md` — For-You 4섹션, 모바일 UI, Moody 개인화, 플레이리스트 분석/추천, 통계 요약, Playwright 추가
- `docs/tasks.md` — Phase 20~22 체크리스트 추가, Current Phase 22로 업데이트
- `docs/plan.md` — Phase 20~22 계획 추가
- `docs/findings.md` — 모바일 UI 분리 전략, Moody Voice 조사 처리, For-You API 확장, 계절 장르 매핑, 플레이리스트 코멘트, Playwright 패턴 추가
- `docs/progress.md` — Phase 20~22 작업 내역 + 파일 목록 추가, 5-Question Reboot 업데이트
- `README.md` — 전체 기능, 테스트, 프로젝트 구조, 환경변수 최신화

---

## Phase 23: 가사 무드 분석 (2026-02-18) ✅

**생성:**
- `src/app/api/lyrics-analyze/route.ts` — Gemini 2.0 Flash 가사 분석 API (무드/테마/감정 + Moody 코멘트, 10분 캐시)
- `src/components/lyrics/LyricsAnalysis.tsx` — 분석 결과 카드 (무드 뱃지 + 감정 뱃지 + #테마 태그 + Moody 코멘트)

**수정:**
- `src/components/lyrics/LyricsPanel.tsx` — LyricsAnalysis 컴포넌트 import + synced/plain 가사 하단에 분석 버튼 배치

**문서:**
- `docs/tasks.md` — Phase 23~28 체크리스트 추가
- `docs/plan.md` — Phase 23~28 계획 추가
- `docs/findings.md` — Gemini 가사 분석 프롬프트 설계, 컴포넌트 위치 결정
- `docs/spec.md` — 가사 무드 분석 기능 명세 추가
- `docs/progress.md` — Phase 23 작업 내역

---

## Phase 24: AI DJ 모드 (2026-02-18) ✅

**생성:**
- `src/app/api/dj-next/route.ts` — DJ 추천 API (시드 아티스트 top-tracks + related-artists, 1분 캐시)
- `src/components/button/DjMode.tsx` — DJ 토글 버튼 (TbWaveSine 아이콘)
- `src/lib/djMode.ts` — extractDjContext() + getDjComment()

**수정:**
- `src/lib/playerContext.tsx` — djMode 상태, toggleDjMode, handleEnded에 DJ 프리페치 로직, prefs 로드/저장
- `src/components/playbackControlPanel/PlaybackControl.tsx` — DjModeButton 추가
- `src/components/mobile/MobileExpandedPlayer.tsx` — AI DJ 토글 버튼 추가
- `src/types/user.ts` — djMode 필드 추가
- `src/app/api/user/preferences/route.ts` — djMode 저장/로드

---

## Phase 25: 음악 일기 (2026-02-18) ✅

**생성:**
- `src/app/diary/page.tsx` — 캘린더 페이지 (월 네비게이션 + 요약 + CalendarGrid + DayDetail)
- `src/app/api/diary/route.ts` — GET: 월별 mood_history + diary_notes 조회, PUT: 메모 저장
- `src/components/diary/CalendarGrid.tsx` — 월간 캘린더 (무드 컬러 도트, 메모 표시)
- `src/components/diary/DayDetail.tsx` — 날짜 상세 (무드 뱃지 + 추천 횟수 + 메모 편집)
- `src/types/diary.ts` — DiaryNote, DayData, MonthData 타입

**수정:**
- `src/components/menu/NavigationMenu.tsx` — "음악 일기" 링크 추가 (MdCalendarMonth)
- `src/lib/moodyVoice.ts` — getDiaryGreeting() 추가

---

## Phase 26: 취향 블렌드 (2026-02-18) ✅

**생성:**
- `src/app/api/blend/route.ts` — POST: 블렌드 생성 (코드 생성 + 유저 데이터 수집)
- `src/app/api/blend/[code]/route.ts` — GET: 블렌드 조회, PUT: 참여 + 비교 결과 계산
- `src/app/blend/page.tsx` — 생성/참여 UI (같이 듣기 레이아웃 재사용)
- `src/app/blend/[code]/page.tsx` — 대기 화면 + 비교 결과
- `src/components/blend/BlendComparison.tsx` — 호환성 점수 원형 차트 + 장르 비교 시각화
- `src/types/blend.ts` — BlendUserData, BlendResult, Blend 타입
- `src/lib/blendCompare.ts` — computeBlendResult() (Jaccard+코사인+에너지 근접도)

**수정:**
- `src/components/menu/NavigationMenu.tsx` — "취향 블렌드" 링크 추가 (MdCompareArrows)

---

## Phase 27: PWA (2026-02-18) ✅

**생성:**
- `public/manifest.json` — PWA 매니페스트 (standalone, theme_color)
- `public/icons/` — icon.svg, icon-192x192.png, icon-512x512.png, icon-maskable-512x512.png, apple-touch-icon.png
- `public/sw.js` — Service Worker (오프라인 네비게이션 폴백)
- `src/app/offline/page.tsx` — 오프라인 페이지 (MoodyAvatar + 재시도)
- `src/components/common/ServiceWorkerRegister.tsx` — SW 등록 (프로덕션 only)

**수정:**
- `src/app/layout.tsx` — manifest + appleWebApp + viewport themeColor 메타데이터
- `.gitignore` — /public/workbox-*.js 추가

---

## Phase 28: 디바이스 패널 강화 (2026-02-18) ✅

**수정:**
- `src/components/button/DeviceConnect.tsx` — 활성 기기 볼륨 슬라이더 (200ms 디바운스), 초록 도트 활성 표시, 새로고침 버튼, UI 레이아웃 개선 (w-80, rounded-lg 카드)
- `src/lib/moodyVoice.ts` — getDeviceComment() 추가 (기기 타입별 코멘트)

---

## Phase 29: UI 통일 + 네비게이션 리팩토링 + 일기 강화 (2026-02-18) ✅

**생성:**
- `src/components/common/MyPageTabs.tsx` — 취향 분석 / 음악 일기 탭 전환 컴포넌트
- `src/app/(moody-note)/layout.tsx` — 공유 레이아웃 (MoodyMessage + MyPageTabs 고정)
- `src/app/(moody-note)/report/page.tsx` — 기존 report/page.tsx 이동
- `src/app/(moody-note)/diary/page.tsx` — 기존 diary/page.tsx 이동 + 2컬럼 레이아웃

**수정:**
- `src/app/page.tsx` — 수동 MoodyAvatar+텍스트 → MoodyMessage size="lg" 교체
- `src/app/search/page.tsx` — MoodyAvatar → MoodyMessage 교체, 최상단 배치
- `src/components/menu/NavigationMenu.tsx` — 분석+일기 → "Moody 노트" 합침, 블렌드/같이듣기 제거
- `src/components/mobile/MobileNav.tsx` — "노트" (MdPerson), /report+/diary active 로직
- `src/components/settings/CrossfadeSlider.tsx` — flex items-center + icon size 20 정렬
- `src/components/diary/DayDetail.tsx` — 무드 선택 10개 버튼 추가, flex 레이아웃 (textarea 확장), "향수로운"→"그리운"
- `src/app/api/diary/route.ts` — mood 필드 저장/조회, diaryMoods 반환
- `src/types/diary.ts` — mood 필드, diaryMoods 타입 추가

**삭제:**
- `src/app/report/page.tsx` — (moody-note) route group으로 이동
- `src/app/diary/page.tsx` — (moody-note) route group으로 이동

**주요 변경:**
- 전 페이지 MoodyMessage size="lg" 통일 (홈/검색/For-You/Report/Diary)
- Next.js route group `(moody-note)`로 report+diary 공유 레이아웃 → 탭 전환 시 레이아웃 점프 방지
- 일기 2컬럼 (캘린더 50% + 상세 50%), 모바일은 1컬럼 스택
- 일기 무드 직접 선택 기능 (mood_history 없이도 무드 기록 가능)

---

## Phase 30: 게스트 모드 + 데이터 영속성 + 로딩 최적화 (2026-02-19) ✅

**생성:**
- `src/lib/prefetch.ts` — Preferences API 모듈 레벨 캐시 (Promise 공유 + 30초 TTL)
- `src/components/common/AppGate.tsx` — 세션/게스트 모드 게이트 컴포넌트

**수정:**
- `src/app/layout.tsx` — LandingScreen 조건 → AppGate 래퍼, dynamic imports 7개 추가, preconnect/dns-prefetch 3개 추가
- `src/app/page.tsx` — 게스트 모드 지원, 온보딩 localStorage 백업, requireAuth() 가드, 비로그인 배너
- `src/components/menu/LibraryMenu.tsx` — 핀 localStorage 백업 (마운트 즉시 복원 + 서버 동기화)
- `src/lib/playerContext.tsx` — fetchPreferences 공유 캐시 사용
- `next.config.mjs` — removeConsole (프로덕션), optimizePackageImports 추가
- `src/app/for-you/page.tsx` — 비로그인 Moody 캐릭터 안내 화면
- `src/app/(moody-note)/report/page.tsx` — 비로그인 Moody 캐릭터 안내 화면
- `src/app/(moody-note)/diary/page.tsx` — 비로그인 Moody 캐릭터 안내 화면

**커밋:**
- `5b0caf3` — feat: 게스트 모드 + 핀 영구저장 + 온보딩 스킵 + 로딩 최적화
- `875d3ee` — feat: 비로그인 시 Moody Pick/노트/일기 안내 화면 추가

**배포:**
- Vercel CLI `vercel --prod --scope vouxxs-projects` → vouxx-moodify.vercel.app 반영

---

## Phase 31: 사이드바 플레이리스트 버그 수정 (2026-02-19) 🔄

**수정:**
- `src/app/api/playlists/route.ts` — 전면 리팩터링
  - `cache: "no-store"` 추가 (Next.js 프로덕션 fetch 캐싱 방지)
  - `owner.id === userId` 필터 추가 (타인 소유 플레이리스트 제외)
  - 모든 플레이리스트 곡 수 병렬 개별 조회 (3개씩 배치 + 200ms 간격)
  - Spotify fields 문법 수정: `tracks.total` → `tracks(total)`
  - enrichment 5개 제한 제거
- `src/components/menu/LibraryMenu.tsx` — sessionStorage 캐시 키 `v2` → `v3`

**주요 발견:**
- Spotify `/me/playlists` 응답에서 `tracks` 필드가 아예 누락됨 (undefined)
- Spotify `?fields=tracks.total` → 빈 `{}` 반환, `?fields=tracks(total)` → 정상 반환
- Turbopack 환경에서 `fs` 모듈 import 시 에러 → 외부 try/catch가 삼켜서 전체 API가 빈 응답 반환
- Next.js 프로덕션에서 `fetch` 기본 캐싱으로 Spotify API 응답 고정될 수 있음

---

## Phase 32: 모바일 UX 개선 + PWA 수정 + MOODY DJ (2026-02-20) ✅

**수정 파일:**
- `src/app/layout.tsx` — viewport `maximumScale: 1`, `userScalable: false` (PWA 확대 방지)
- `src/app/globals.css` — `@media (max-width: 767px)` 모바일 스크롤바 숨김
- `src/components/mobile/MiniPlayer.tsx` — `bottom-[62px]` 간격 + 프로그레스바 하단 외부 이동
- `src/components/mobile/MobileNav.tsx` — 플로팅 글라스 (`bottom-1.5 left-1.5 right-1.5 glass-panel`)
- `src/components/mobile/MainContainer.tsx` — 하단 패딩 조정 (`pb-[130px]`/`pb-[68px]`)
- `src/components/mobile/MobileExpandedPlayer.tsx` — 터치 충돌 수정 + 볼륨 슬라이더 + MOODY DJ
- `src/layout/Header.tsx` — 뒤로가기 모바일 항상 표시
- `src/components/button/DjMode.tsx` — "AI DJ" → "MOODY DJ" 리네이밍
- `src/lib/djMode.ts` — MOODY DJ 코멘트 통일
- `src/lib/playerContext.tsx` — togglePlay SDK fallback, 자동 재연결, audio-features 캐시, prefs 디바운스 2초

**주요 변경:**
- PWA 설치 시 확대 방지 (viewport maximumScale: 1)
- MiniPlayer ↔ MobileNav 사이 6px 간격 + 프로그레스바 border-radius 클리핑 해결
- 모바일 확장 플레이어: 프로그레스바 터치↔스와이프 충돌 해결, 볼륨 조절 추가
- 하단 탭바: 플로팅 리퀴드 글라스 (iOS 26 스타일)
- 상단바: 모바일에서도 뒤로가기 버튼 항상 표시
- 모바일 전체 스크롤바 숨김
- AI DJ → MOODY DJ 전면 리네이밍
- 재생 버튼 안정성: SDK disconnect 시 REST API fallback + 자동 재연결
- Rate limit: audio-features sessionStorage 캐시 + prefs 디바운스 증가

---

## Phase 33: 음악일기 제거 + 이모지→아이콘 + 3대 기능 추가 (2026-02-21) ✅

**삭제:**
- `src/app/(moody-note)/diary/page.tsx` — 음악일기 페이지
- `src/app/api/diary/route.ts` — 일기 API
- `src/components/diary/CalendarGrid.tsx`, `DayDetail.tsx` — 일기 컴포넌트
- `src/types/diary.ts` — 일기 타입
- `src/components/common/MyPageTabs.tsx` — 탭 전환 (일기 제거로 불필요)
- MongoDB `diary_notes` 컬렉션 드롭

**생성:**
- `src/app/api/playlist-mood/route.ts` — 플레이리스트 무드 분석 API
- `src/app/api/mood-flow/route.ts` — 무드 플로우 큐 API (3-phase interpolation)
- `src/app/api/weekly-recap/route.ts` — 주간 리캡 API
- `src/components/player/SmartContinueToast.tsx` — 스마트 이어듣기 토스트
- `src/components/home/WeeklyRecap.tsx` — 주간 리캡 카드

**수정:**
- `src/app/(moody-note)/layout.tsx` — diary 관련 코드 제거, 단순화
- `src/components/mobile/MobileNav.tsx` — diary active 체크 제거
- `src/components/menu/NavigationMenu.tsx` — diary active 체크 제거
- `src/lib/moodyVoice.ts` — getDiaryGreeting 제거, getMoodFlowComment/getMoodFlowReadyComment/getSmartContinueMessage/getWeeklyRecapComment 추가
- `src/app/for-you/page.tsx` — 이모지 → MdMyLocation/MdDiamond/MdReplay/MdNewReleases 아이콘
- `src/app/(moody-note)/report/page.tsx` — 이모지 → MdBarChart/MdTheaters/MdEmojiEvents/MdAccessTime 아이콘
- 12개 파일 ♪ → MdMusicNote 아이콘 교체
- `src/components/playlist/PlaylistAnalysis.tsx` — 무드 분포 섹션 추가
- `src/lib/playerContext.tsx` — smartContinuePrompt + appendToQueueAndPlay 추가
- `src/app/layout.tsx` — SmartContinueToast + WeeklyRecap dynamic import
- `src/app/page.tsx` — flow 모드 추가 (프리셋 + MoodSelector), WeeklyRecap 카드 삽입

**주요 변경:**
- 음악일기 기능 완전 제거 (코드 + DB 데이터)
- 전체 이모지 → react-icons/md 아이콘 교체 (접근성/일관성)
- 무드 플로우 큐: 시작→끝 무드 지정 시 3단계 보간으로 자연스러운 전환 큐 생성
- 스마트 이어듣기: 큐 끝 + DJ OFF + repeat OFF 시 Moody 토스트로 이어듣기 제안
- 주간 리캡: 홈에 이번 주 청취 통계 카드 표시 (곡 수/시간/탑 아티스트/탑 무드)
- moodyVoice 5개 함수 추가 (Moody 캐릭터성 강화)

---

## Phase 34: 보안 설정 (2026-02-21) ✅

**생성:**
- `public/robots.txt` — API 경로 크롤링 차단 (`Disallow: /api/`)

**수정:**
- `next.config.mjs` — `headers()` 함수 추가 (6개 보안 헤더: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Permissions-Policy, CSP frame-ancestors)

---

## Phase 35: 통합 클라이언트 캐시 (2026-02-21) ✅

**생성:**
- `src/lib/clientCache.ts` — 중앙 sessionStorage 캐시 유틸 (CACHE_VERSION 기반 자동 무효화, readCache/writeCache/invalidateClientCache)

**수정:**
- `src/components/menu/LibraryMenu.tsx` — 분산 sessionStorage 로직 → `writeCache` import 교체
- `src/components/mobile/MobileLibrary.tsx` — 동일 패턴 적용

---

## Phase 36: 429/403 쿨다운 강화 (2026-02-21) ✅

**생성:**
- `src/lib/cooldown.ts` — 클라이언트 쿨다운 공유 모듈 (모듈 레벨 상태, Context 불필요)

**수정:**
- `src/lib/spotify.ts` — 403 경로 블록 (`_403blockedPaths` Map, 5분 TTL), 429 재시도 2회→1회 (3초 상한), exponential backoff 제거
- `src/app/api/playlists/route.ts` — spotifyFetch 큐 분리 → 직접 `fetchOnce` 사용, Retry-After 기반 캐시 TTL (최대 10분), Spotify `tracks→items` 필드명 변경 대응
- `src/components/menu/LibraryMenu.tsx` — 429 감지 시 `setClientCooldown()` 호출

**주요 변경:**
- spotifyFetch 큐가 for-you/core와 playlists를 직렬화하여 rate limit 유발 → playlists를 독립 fetch로 분리
- Spotify가 8791초(~2.4시간) Retry-After 반환 발견 → 과도한 재시도가 rate limit 악화의 근본 원인

---

## Phase 37: 마지막 재생곡 기억 (2026-02-21) ✅

**생성:**
- `src/lib/lastPlayed.ts` — localStorage 기반 마지막 재생 상태 저장/복원 (트랙 + 큐 최대 20곡 + index)

**수정:**
- `src/lib/playerContext.tsx` — 트랙 변경 시 3초 디바운스로 `saveLastPlayed()`, 마운트 시 큐 비어있으면 `loadLastPlayed()` 복원 (자동재생 안 함)

---

## Phase 38: 하단바 5→4개 (2026-02-21) ✅

**수정:**
- `src/components/mobile/MobileNav.tsx` — NAV_ITEMS에서 검색 탭 제거 (홈/Pick/노트 3개 + 보관함 버튼 = 4개)
  - 검색은 헤더 SearchBar (Ctrl+K)로 접근 가능

---

## Phase 39: 플레이리스트 기반 추천 강화 (2026-02-21) ✅

**생성:**
- `src/lib/forYouBase.ts` — 코어 데이터 수집 (최근 재생 + 탑 아티스트 + 장르 + 플레이리스트 프로필)
- `src/lib/playlistFallback.ts` — 플레이리스트 기반 아티스트/장르 폴백 추천 (30분 캐시)
- `src/app/api/for-you/core/route.ts` — 코어 For-You 데이터 엔드포인트
- `src/app/api/for-you/sections/route.ts` — 섹션별 추천 (계절/무드 기반)
- `src/app/api/for-you/artists/route.ts` — 아티스트 기반 추천 (관련 아티스트 + 신곡)

**수정:**
- `src/lib/djMode.ts` — `extractDjContext()`에 playlistArtistIds 파라미터 추가
- `src/types/forYou.ts` — playlistProfile 타입 추가
- `src/app/for-you/page.tsx` — for-you/core 엔드포인트 사용으로 전환

**주요 변경:**
- 기존 단일 `/api/for-you` → `/api/for-you/core`, `/api/for-you/sections`, `/api/for-you/artists` 3개 엔드포인트 분리
- 플레이리스트 장르를 0.5배 가중치로 추천에 반영 (topArtists 장르보다 낮게)
- DJ 모드에서 플레이리스트 아티스트를 seed로 활용

---

## Phase 40: 청취 통계 안내 (2026-02-21) ✅

**수정:**
- `src/app/(moody-note)/report/page.tsx` — 리포트 헤더에 "Spotify 최근 데이터 기반 분석 · 앱 내 별도 누적 없음" 안내 문구 추가 (text-xs text-lightgray)

---

## Phase 34-40 플레이리스트 로딩 버그 수정 (2026-02-21) ✅

**수정:**
- `src/app/api/playlists/route.ts` — 전면 리팩터링: spotifyFetch 큐 제거 → 독립 `fetchOnce()` 사용, enrichment도 직접 fetch, Retry-After 기반 에러 캐시
- `src/components/menu/LibraryMenu.tsx` — localStorage 영구 캐시 (`moodify_playlists` 키) 추가, 이전 sessionStorage `v4` 포맷 마이그레이션, API 실패 시 기존 데이터 유지
- `src/lib/spotify.ts` — 429 재시도 2회→1회 축소 (rate limit 악화 방지), 대기 상한 3초

**근본 원인:**
- `spotifyFetch` 직렬 큐가 for-you/core (10+ 호출)와 playlists를 직렬화 → playlists가 큐 뒤에 대기하다 rate limit 소진
- 429 발생 시 2회 재시도 + exponential backoff (최대 10초)가 큐를 더 지연시켜 악순환
- 해결: playlists 독립 fetch + 재시도 1회 축소 + localStorage 영구 캐시로 회복력 강화

---

## Phase 41: PWA 스플래시 스크린 (2026-02-21) ✅

**생성:**
- `scripts/generate-splash.mjs` — sharp 기반 스플래시 이미지 생성 스크립트 (globals.css 그라데이션을 SVG로 재현 → icon-512x512.png 합성 → JPEG 출력)
- `src/lib/splashScreens.ts` — 18개 디바이스 × light/dark = 36개 `apple-touch-startup-image` 메타데이터 (device-width/height + DPR + prefers-color-scheme media query)
- `public/splash/` — 36개 스플래시 이미지 (총 1.9MB, JPEG quality 85)

**수정:**
- `src/app/layout.tsx` — `appleWebApp.startupImage: SPLASH_STARTUP_IMAGES` 추가
- `package.json` — `"generate:splash": "node scripts/generate-splash.mjs"` 스크립트 추가

**주요 변경:**
- iOS PWA 런치 스크린: 홈화면에서 앱 실행 시 앱 그라데이션 배경 + 중앙 아이콘 표시
- 라이트/다크 모드: `prefers-color-scheme` media query로 시스템 테마에 맞는 스플래시 자동 선택
- 대상: iPhone SE ~ 16 Pro Max (12기종) + iPad 9.7" ~ Pro 12.9" (6기종), portrait only
- Android PWA: manifest.json의 background_color/theme_color/icons로 자동 생성 (추가 작업 불필요)

---

## Phase 42: Like 버튼 수정 + 카피라이트 (2026-02-21) ✅

**수정:**
- `src/app/api/tracks/like/route.ts` — PUT/DELETE에서 `ids`를 query param 대신 JSON body(`{ ids: [id] }`)로 전달. `Content-Type: application/json` 설정 시 Spotify가 body에서 ids를 읽으므로 body 누락으로 동작 실패하던 버그 수정
- `src/components/menu/LibraryMenu.tsx` — 왼쪽 패널 플레이리스트 목록 하단에 `© zei` 카피라이트 추가 (사이드바 접힘 시 숨김)

---

## Phase 43.1: 카피라이트 위치 이동 (2026-02-21) ✅

**수정:**
- `src/components/menu/LibraryMenu.tsx` — 사이드바 `© zei` 카피라이트 제거
- `src/app/layout.tsx` — 메인 콘텐츠 영역 하단 여백에 `© 2026 zei. All rights reserved.` absolute 고정 배치

---

## Phase 43: WeeklyRecap 홈 → 무디 노트 이동 (2026-02-21) ✅

**이동:**
- `src/components/home/WeeklyRecap.tsx` → `src/components/report/WeeklyRecap.tsx` (max-w-xl 제거, mb-4 추가)

**수정:**
- `src/app/page.tsx` — WeeklyRecap dynamic import + 렌더링 제거
- `src/app/(moody-note)/report/page.tsx` — WeeklyRecap import 추가, TasteOverview 위 최상단 배치

**주요 변경:**
- "이번 주의 기록"은 과거 회고 성격 → 액션 중심 홈보다 분석/리포트 페이지(무디 노트)가 적합
- 홈은 추천 액션에만 집중하는 구조로 간결해짐

---

## Phase 44: 13가지 이슈 일괄 수정 (2026-02-23) ✅

### Batch 1: 핵심 버그 & UX

**수정:**
- `src/app/api/tracks/like/route.ts` — `spotifyFetch` → `directSpotifyFetch` (큐 바이패스, 8초 타임아웃)
- `src/components/button/Like.tsx` — optimistic update + 에러 롤백 + 토스트 알림
- `src/lib/spotify.ts` — `extractTrack`에 `is_playable === false` 필터, `getRecommendations`에도 필터 추가, `normalizeTrackName`/`trackDedupeKey` 중복 제거 함수, Audio Features 스코어링
- `src/app/page.tsx` — `nickname-updated` 이벤트 발행, `fetchRecommendations(refresh)` 파라미터, 프리페치 3000→1000ms
- `src/components/menu/UserMenu.tsx` — `nickname-updated` 이벤트 리슨
- `src/components/playlist/PlaylistRecommendations.tsx` — 이름+아티스트 중복 제거, 새로고침 버튼, offset 기반 아티스트 로테이션

### Batch 2: 추천 로직 개선

**수정:**
- `src/lib/spotify.ts` — `seenTrackKeys` Set으로 normalizedName+artist 중복 방지, Audio Features API 스코어링 (energy/valence/danceability/tempo)
- `src/app/api/recommendations/route.ts` — `refresh` 파라미터로 캐시 바이패스
- `src/app/page.tsx` — "다른 추천 받기" `onClick={() => fetchRecommendations(true)}`
- `src/components/recommend/RelatedArtists.tsx` — X 버튼 + 블랙리스트 API + optimistic UI
- `src/app/api/for-you/artists/route.ts` — MongoDB 블랙리스트 쿼리 + excludeIds 필터링

### Batch 3: UI/UX 개선

**생성:**
- `src/components/common/Carousel.tsx` — 재사용 캐러셀 (ResizeObserver, scroll 이벤트, 좌우 화살표)

**수정:**
- 8개 추천 컴포넌트 Carousel 적용 — HiddenGems, SimilarTracks, RecentlyPlayed, Rediscover, SeasonalTracks, NewReleases, RelatedArtists, RecentlyPlayedRecommendations
- `src/app/api/for-you/sections/route.ts` — 딜레이 2000→500ms, 장르 검색 `Promise.all` 병렬화
- `src/app/api/for-you/core/route.ts` — `saveListeningHistory()` MongoDB 누적 저장, `getAccumulatedHistory()` 최대 500개 조회, `listening_history` 컬렉션 (unique index: spotifyId+played_at)
- `src/app/api/artists/[id]/route.ts` — `include_groups=album,single,compilation`, `limit=50&market=KR`, 페이지네이션 (next URL), 최신순 정렬
- `src/types/artist.ts` — `album_group` 필드 추가
- `src/components/artist/ArtistAlbumGrid.tsx` — 필터 탭 (전체/앨범/싱글/컴필), 타입별 카운트, 필터별 앨범 표시

---

## Phase 45: 캐러셀 UX 개선 + 재생목록 번호 색상 (2026-02-23) ✅

**수정:**
- `src/components/common/Carousel.tsx` — 전면 리팩터링
  - 마우스 드래그 스크롤 추가 (mousedown/mousemove/mouseup, 드래그 후 클릭 방지)
  - 데스크톱 좌우 화살표 버튼 추가 (캐러셀 바깥 양옆 배치, 세로 길쭉한 직사각형)
  - 버튼 항상 표시 (hover 불필요), 스크롤 끝 도달 시 해당 방향 버튼 자동 숨김
  - 테마 변수 사용 (`bg-lineblack`, `border-border`, `text-lightgray`) → 라이트/다크 모드 대응
  - 모바일에서 버튼 숨김 (`hidden md:flex`), 터치 드래그만 유지
  - ResizeObserver + scroll 이벤트로 버튼 상태 실시간 갱신
- `src/components/recommend/GenreRecommendations.tsx` — 인라인 `overflow-x-auto` div → `Carousel` 컴포넌트 교체 (장르 칩 + 트랙 목록)
- `src/components/recommend/NowPlayingQueue.tsx` — 현재 재생 중 트랙 번호 색상 `text-accent` → `text-pink` (재생 바/곡명과 통일)

**주요 변경:**
- 캐러셀 데스크톱 UX: 드래그 + 버튼 양쪽 배치로 직관적 네비게이션
- 캐러셀 버튼: `[◀] [캐러셀 콘텐츠] [▶]` flex 레이아웃, 콘텐츠 위에 겹치지 않음
- 재생목록 번호: 전체 active 색상 text-pink 통일

---

## Phase 46: 로그아웃 시 게스트 모드 초기화 (2026-02-23) ✅

**수정:**
- `src/components/menu/UserMenu.tsx` — 로그아웃 클릭 시 `localStorage.removeItem("moodify_guest")` 추가

**주요 변경:**
- 로그아웃 후 재방문 시 랜딩 화면("시작하기" 버튼)이 항상 표시되도록 수정
- 기존: 게스트 모드가 localStorage에 영구 저장되어 로그아웃 후에도 랜딩 건너뜀
- 수정: 로그아웃 시 게스트 플래그 제거 → 비로그인 상태에서 랜딩 화면 정상 표시

---

## Phase 47: 토스트 메시지 테마 대응 (2026-02-23) ✅

**수정:**
- `src/components/common/Toast.tsx` — `bg-black/85 backdrop-blur-sm` → `glass-panel !rounded-full` 교체

**주요 변경:**
- 라이트모드: 반투명 밝은 유리 배경 + 어두운 텍스트 (`--color-white: #1a1025`)
- 다크모드: 반투명 어두운 유리 배경 + 밝은 텍스트 (`--color-white: #fff`)
- 기존: `bg-black/85 text-white` 하드코딩 → 라이트모드에서 어두운 배경 + 어두운 글씨로 가독성 불량

---

## Phase 48: 페이지 로딩 성능 전면 개선 (2026-02-24) ✅

**생성:**
- `src/components/common/Skeleton.tsx` — 공통 스켈레톤 컴포넌트 (Skeleton, AlbumSkeleton, ArtistSkeleton, PlaylistSkeleton)

**수정:**
- `src/components/common/AppGate.tsx` — `checked` state + `useEffect` 제거, `guestMode` useState 초기값에서 localStorage 동기 읽기 (페이지 전환 시 스피너 깜빡임 제거)
- `src/lib/playerContext.tsx` — `setInterval(200ms)` + `getCurrentState()` → `requestAnimationFrame` 로컬 카운터 (재생 중 SDK 호출 5/s → 0/s, 이벤트 기반 보정)
- `src/lib/useAlbumColor.ts` — 모듈 레벨 `Map` 캐시 추가 (최대 50개 LRU), 3곳 독립 호출 → 캐시 히트 시 즉시 반환
- `src/app/album/[id]/page.tsx` — 풀스크린 스피너 → `AlbumSkeleton` 교체
- `src/app/artist/[id]/page.tsx` — 풀스크린 스피너 → `ArtistSkeleton` 교체
- `src/app/playlist/[id]/page.tsx` — 풀스크린 스피너 → `PlaylistSkeleton` 교체
- `src/app/page.tsx` — 7개 셀렉터 static import → `next/dynamic` 코드 스플리팅
- `src/app/layout.tsx` — blocking `<script>` 추가 (다크모드 FOUC 제거), `dns-prefetch` → `preconnect` (sdk.scdn.co)
- `src/lib/themeContext.tsx` — `useEffect` 기반 테마 복원 제거, `document.documentElement.classList.contains("dark")`로 동기 초기화
- `src/lib/spotify.ts` — 직렬 큐(`_queue` chain) → 세마포어 기반 동시성 3개 + 50ms 간격

**주요 변경:**
- AppGate: localStorage.getItem은 동기 API → useState 초기값에서 즉시 읽어 불필요한 로딩 스피너 제거
- Progress: rAF 기반 로컬 카운터로 부드러운 진행 + player_state_changed 이벤트에서 보정 (SDK 호출 제거)
- 앨범 색상: DynamicBackground/FullscreenPlayer/LyricsPanel 3곳에서 같은 이미지 중복 추출 → 캐시 히트
- 스켈레톤: 풀스크린 스피너 대신 실제 레이아웃과 유사한 펄스 애니메이션으로 체감 로딩 개선
- spotifyFetch: Report 페이지 3개 Spotify API 호출이 직렬(900ms+) → 동시(300ms)로 단축
- 테마 FOUC: hydration 전 blocking script로 다크모드 클래스 적용 → 깜빡임 제거

---

## Phase 49: Spotify API 호출 수 감축 (2026-02-24) ✅

**수정:**
- `src/app/api/report/route.ts` — `recentTracksForClient` 배열 수집 + 응답에 포함 (클라이언트가 별도 recently-played 호출 불필요)
- `src/app/(moody-note)/report/page.tsx` — 중복 API 3개 제거 (`/api/recently-played`, `/api/stats/top-tracks`, `/api/stats/top-artists` 초기 로드), report 응답에서 recentTracks/초기 stats 추출, stats lazy load (timeRange 변경 시만), default timeRange `medium_term` → `long_term`
- `src/app/api/for-you/sections/route.ts` — 장르 검색 3→2개, 아티스트 폴백 5→3명
- `src/app/api/for-you/artists/route.ts` — 아티스트 seed 2→1, 트랙 검색 3→2, 앨범 검색 3→2, 앨범 트랙 3→2
- `src/lib/spotify.ts` — getRecommendations: 1차 아티스트 3→2명, 2차 장르 3→2/아티스트 2→1; 세마포어 MAX_CONCURRENT 3→2, GAP 50→100ms
- `src/app/page.tsx` — for-you/core prefetch: sessionStorage 캐시 히트 시 스킵

**생성:**
- `e2e/api-reduction.spec.ts` — Phase 49 Playwright 검증 (코드 검증 12개 + 스모크 테스트 5개)
- `playwright.e2e.config.ts` — 포트 3001 전용 Playwright 설정 (dev 서버 재사용)

**주요 변경:**
- Report 페이지: 마운트 시 5개 API 호출 → 2개 (`/api/report` + `/api/playlists`)만, Spotify 호출 ~13회 → ~3회
- For-You Sections: 최대 10회 → 최대 7회
- For-You Artists: 최대 11회 → 최대 7회
- Recommendations: 최대 18회 → 최대 11회
- 세마포어: 호출 속도 절반으로 감속 → rate limit 30초 윈도우 내 호출 수 감소
- Home prefetch: 재방문 시 3~9회 절약
- Playwright 검증: api-reduction 17/17 통과 + 기존 smoke 14/14 통과 = **총 31개 테스트 전체 통과**

---

## Phase 50: 카피라이트 버전 표시 + 자동 버전 관리 (2026-02-24) ✅

**생성:**
- `src/lib/version.ts` — `APP_VERSION` 상수 (standard-version이 자동 bump)
- `scripts/version-updater.js` — plain-text 파일용 커스텀 updater (readVersion/writeVersion)

**수정:**
- `.versionrc` — `bumpFiles` 배열 추가 (package.json, package-lock.json, version.ts)
- `src/app/layout.tsx` — footer에 `v{APP_VERSION}` import + 표시
- `CLAUDE.md` — 버전 관리 규칙 섹션 추가

---

## Phase 51: 보안 취약점 패치 (2026-02-25) ✅

**수정:**
- `package-lock.json` — `npm audit fix`로 minimatch ReDoS 취약점 패치
  - minimatch 3.1.2 → 3.1.4
  - minimatch 9.0.5 → 9.0.7
  - minimatch 10.2.0 → 10.2.3

---

## Phase 52: 모바일 앱 Bearer 토큰 인증 지원 (2026-02-25) ✅

**생성:**
- `src/lib/getAuthToken.ts` — 세션 쿠키 OR Bearer 토큰 듀얼 인증 헬퍼
  - 1순위: `getServerSession(authOptions)` (웹 쿠키)
  - 2순위: `Authorization: Bearer` 헤더 + Spotify `/me` 유저 정보 조회 (모바일)
  - 반환: `{ accessToken, email, spotifyId }`

**수정 (36개 API 라우트):**
- `src/app/api/for-you/core/route.ts`
- `src/app/api/for-you/sections/route.ts`
- `src/app/api/for-you/artists/route.ts`
- `src/app/api/albums/[id]/route.ts`
- `src/app/api/artists/[id]/route.ts`
- `src/app/api/audio-features/[id]/route.ts`
- `src/app/api/auto-recommend/route.ts`
- `src/app/api/blend/route.ts`
- `src/app/api/blend/[code]/route.ts`
- `src/app/api/dj-next/route.ts`
- `src/app/api/genre-recommendations/route.ts`
- `src/app/api/lyrics-analyze/route.ts`
- `src/app/api/mood-flow/route.ts`
- `src/app/api/mood-history/route.ts`
- `src/app/api/moody-analyze/route.ts`
- `src/app/api/moody-remember/route.ts`
- `src/app/api/playlist-mood/route.ts`
- `src/app/api/playlists/route.ts`
- `src/app/api/playlists/[id]/route.ts`
- `src/app/api/playlists/[id]/edit/route.ts`
- `src/app/api/playlists/[id]/tracks/route.ts`
- `src/app/api/playlists/create/route.ts`
- `src/app/api/recently-played/route.ts`
- `src/app/api/recently-played-recommendations/route.ts`
- `src/app/api/recommendations/route.ts`
- `src/app/api/report/route.ts`
- `src/app/api/rooms/route.ts`
- `src/app/api/rooms/[code]/route.ts`
- `src/app/api/rooms/[code]/join/route.ts`
- `src/app/api/search/route.ts`
- `src/app/api/stats/top-artists/route.ts`
- `src/app/api/stats/top-tracks/route.ts`
- `src/app/api/top-genres/route.ts`
- `src/app/api/user/preferences/route.ts`
- `src/app/api/user/blacklist/route.ts`
- `src/app/api/weekly-recap/route.ts`

**주요 변경:**
- 모든 API 라우트에서 `getServerSession` + `authOptions` import → `getAuthToken` import 교체
- `session.accessToken` → `auth.accessToken`, `session.user?.email` → `auth.email`, `session.user?.id` → `auth.spotifyId`
- 웹: 기존 세션 쿠키 동작 100% 유지 (getAuthToken이 세션 우선 확인)
- 모바일: Bearer 토큰으로 인증 시 Spotify /me 1회 호출로 유저 정보 확보

---

## Phase 53: Spotify API 2026.02 마이그레이션 + 플레이리스트 CRUD 수정 (2026-02-25) ✅

**수정:**
- `src/app/api/playlists/create/route.ts` — `/users/{id}/playlists` → `/me/playlists`, `spotifyFetch` → 직접 `fetch` + 429 재시도 (30초 대기), `invalidateCache` 추가
- `src/app/api/playlists/[id]/tracks/route.ts` — POST/DELETE `/tracks` → `/items`
- `src/lib/playlistFallback.ts` — `/tracks` → `/items`
- `src/components/playlist/CreatePlaylistModal.tsx` — 에러 상태 + 실패 시 에러 메시지 UI
- `src/components/menu/LibraryMenu.tsx` — `onCreated`에서 `saveLocalPlaylists` + `writeCache` 추가, `playlist-deleted` 이벤트 리스너
- `src/components/menu/LibraryItems.tsx` — 기존 핀 버튼 구조 복원 (삭제 버튼은 상세 페이지로 이동)
- `src/components/playlist/PlaylistActionBar.tsx` — 삭제 버튼 추가 (휴지통 아이콘, `ml-auto`)
- `src/app/playlist/[id]/page.tsx` — `handleDelete` 핸들러 + `playlist-deleted` 이벤트 발행 + 홈 이동

**생성:**
- `src/app/api/playlists/[id]/unfollow/route.ts` — Spotify `DELETE /playlists/{id}/followers` + 직접 `fetch` + 429 재시도

**주요 변경:**
- Spotify 2026년 2월 API 변경 대응: 제거된 엔드포인트를 신규 엔드포인트로 전환
- 플레이리스트 생성/삭제를 `spotifyFetch` 큐에서 분리 → 사용자 액션이 rate limit 쿨다운에 차단되지 않음
- 삭제(unfollow) 기능 추가: 상세 페이지 ActionBar에 휴지통 버튼 → confirm → Spotify unfollow → 사이드바 즉시 동기화

---

## Phase 54: 로딩 성능 최적화 + UI 개선 (2026-02-26) ✅

### 54-1: 로그인 버튼 드롭다운 + About 페이지
**수정:**
- `src/components/button/SignIn.tsx` — 텍스트 → BiUser 아이콘 + 드롭다운 (Login, About)

**생성:**
- `src/app/about/page.tsx` — 프로젝트 소개 + 17개 기능 + 기술스택 + 데이터 출처 + 크레딧

**수정:**
- `src/components/common/AppGate.tsx` — PUBLIC_PATHS (`/about`) 바이패스 추가

### 54-2: 페이지 로딩 성능 최적화 (SWR + 프리페치)
**수정:**
- `src/lib/clientCache.ts` — `readCache`에 `maxAgeMs` optional 파라미터 추가
- `src/app/artist/[id]/page.tsx` — 캐시 히트 시 `return` 제거 → SWR 패턴 (즉시 표시 + 백그라운드 갱신)
- `src/app/album/[id]/page.tsx` — 동일 SWR 패턴 적용
- `src/app/page.tsx` — For-You 프리페치 core → core/sections/artists 3개 확장 (30분 TTL)

### 54-3: playerContext 무한 업데이트 수정
**수정:**
- `src/lib/playerContext.tsx` — `progressRef` 도입, rAF에서 ref로 실시간 추적 + 250ms 간격 state sync, 트랙 종료 감지도 ref 기반

### 54-4: 초기 로딩 스피너 제거
**수정:**
- `src/components/common/AppGate.tsx` — 세션 체크 순서 변경 (session/guestMode → loading)
- `src/app/page.tsx` — 중복 로딩 스피너 → `return null`
- `src/app/for-you/page.tsx` — 중복 로딩 스피너 → `return null`
- `src/app/(moody-note)/report/page.tsx` — 중복 로딩 스피너 → `return null`
- `src/app/listen-together/page.tsx` — 중복 로딩 스피너 → `return null`
- `src/app/blend/page.tsx` — 중복 로딩 스피너 → `return null`

### 54-5: MoodHistory 이동 + Report 레이아웃 재설계
**수정:**
- `src/app/for-you/page.tsx` — MoodHistory import/컴포넌트 제거
- `src/app/(moody-note)/report/page.tsx` — MoodHistory 추가, 5개 섹션으로 재구성 (이번 주 / 나의 취향 / 리스닝 패턴 / 뱃지 / Top 아티스트&트랙)
- `src/components/recommend/MoodHistory.tsx` — full 모드 2컬럼 재설계 (감정 타임라인 + 지난주 비교)

## Phase 55: UI 소소한 개선 ✅

### 2026-02-26 - Report/About/UserMenu UI 개선

**수정:**
- `src/app/(moody-note)/report/page.tsx` — 하단 "Spotify 최근 데이터 기반 분석" 텍스트 제거
- `src/components/menu/UserMenu.tsx` — 닉네임 저장 버튼 `text-accent` → `text-pink`, 버튼에서 닉네임/삼각형 제거(아이콘만), About 메뉴 항목 추가
- `src/app/about/page.tsx` — 음표 아이콘 → MoodyAvatar 교체, "Powered by Spotify & Google Gemini" 제거

## Phase 56: 아이콘 Lucide 통일 + 재생버튼 스타일 개선 ✅

### 2026-02-26 - 전체 아이콘 Lucide 통일 + 재생버튼 핑크 원형

**수정 (플레이어 버튼 — Lucide 통일):**
- `src/components/button/PlayPause.tsx` — LuPlay/LuPause + 핑크 원형 + fill/stroke white
- `src/components/button/Shuffle.tsx` — LuShuffle
- `src/components/button/Backward.tsx` — LuSkipBack
- `src/components/button/Foward.tsx` — LuSkipForward
- `src/components/button/Repeat.tsx` — LuRepeat/LuRepeat1
- `src/components/button/Volume.tsx` — LuVolume2/LuVolumeX
- `src/components/button/Pip.tsx` — LuPictureInPicture2
- `src/components/button/FullScreen.tsx` — LuMaximize/LuMinimize
- `src/components/button/Lyrics.tsx` — LuText
- `src/components/button/PlayList.tsx` — LuListMusic
- `src/components/button/DjMode.tsx` — LuAudioLines
- `src/components/button/Share.tsx` — LuShare2
- `src/components/button/DeviceConnect.tsx` — LuMonitor/LuSmartphone/LuSpeaker/LuTv/LuTablet/LuRefreshCw/LuVolume2

**수정 (모바일/풀스크린 플레이어):**
- `src/components/mobile/MiniPlayer.tsx` — LuPlay/LuPause/LuSkipForward + 핑크 원형
- `src/components/mobile/MobileExpandedPlayer.tsx` — 전체 아이콘 Lucide + 핑크 원형
- `src/components/mobile/MobileLibrary.tsx` — LuX/LuMusic
- `src/components/fullscreen/FullscreenPlayer.tsx` — 전체 아이콘 Lucide + 핑크 원형

**수정 (메뉴/네비게이션):**
- `src/components/menu/NavigationMenu.tsx` — LuHouse/LuSearch/LuSparkles/LuUser
- `src/components/mobile/MobileNav.tsx` — LuHouse/LuSparkles/LuUser/LuListMusic
- `src/components/menu/UserMenu.tsx` — LuUser/LuPencil/LuCheck/LuX/LuInfo/LuExternalLink
- `src/components/menu/LibraryMenu.tsx` — LuPanelLeftClose/LuPanelLeftOpen/LuPlus

**삭제 (패키지):**
- `@lineiconshq/react-lineicons`, `@lineiconshq/free-icons` — npm uninstall

---

## Test Results

<!-- 테스트 실행 결과. -->

| Test | Input | Expected | Actual | Status |
| ---- | ----- | -------- | ------ | ------ |
| `npm run build` | 전체 빌드 | 에러 없이 완료 | 성공 | ✅ |
| E2E 빌드 검증 | `next build` | 에러 없음 | 성공 | ✅ |
| E2E 라우트 스모크 (9개) | 비로그인 페이지 접속 | LandingScreen 렌더링 | LandingScreen 렌더링 | ✅ |
| E2E /stats 로딩 | /stats 접속 | 페이지 로드 | 성공 | ✅ |
| E2E DOM 구조 (3개) | 타이틀, lang, pageerror | 정상 | 정상 | ✅ |
| E2E API 감축 검증 (17개) | 코드 검증 12 + 스모크 5 | 통과 | 17/17 통과 | ✅ |
| `npm audit` | 보안 취약점 | 0 vulnerabilities | 0 vulnerabilities | ✅ |

## Phase 57: 보안 취약점 패치 ✅

### 2026-03-19 - flatted + Next.js 보안 업데이트

**수정 파일**:
- `package.json` — next 16.1.6 → 16.2.0
- `package-lock.json` — flatted 3.3.3 → 3.4.0, next 16.2.0 관련 deps

**패치 내역**:
- flatted GHSA-25h7-pfq9-p65f (High, DoS via recursive parse stack overflow)
- next GHSA-mq59/jcc7/3x4c/h27x/ggv3 (Moderate, CSRF/DoS/HTTP smuggling 등 5건)
- `npm audit`: 0 vulnerabilities

## Phase 58: Hydration 버그 수정 + Weather API 안정화 ✅

### 2026-03-19 - React #418 hydration mismatch + Weather API 500 수정

**수정 파일**:
- `src/app/for-you/page.tsx` — `getForYouGreeting()` 직접 호출 → `useState` + `useEffect`로 클라이언트 전용 실행 (SSR/CSR 시간 차이로 인한 hydration 불일치 해결)
- `src/lib/weather.ts` — `OPENWEATHERMAP_API_KEY` 미설정 시 즉시 throw하는 guard 추가

**주요 변경**:
- React #418: `getForYouGreeting()`이 `new Date().getHours()`를 사용하여 서버/클라이언트 시간 차이 시 다른 인사말 렌더링 → hydration 불일치
- Weather API 500: 운영 환경에 `OPENWEATHERMAP_API_KEY` 미등록 시 명확한 에러 메시지 반환

---

### 2026-03-19 - CSP frame-ancestors 로컬 개발 지원

**수정 파일**:
- `next.config.mjs` — `frame-ancestors`에 `http://localhost:3000` 추가

**주요 변경**:
- vouxx_resume의 Playwright E2E 테스트에서 moodify iframe 로드 시 CSP 에러 발견
- 로컬 개발 환경(localhost:3000)에서 iframe 임베딩 허용

---

---

### 2026-03-20 - React #418 Hydration Mismatch 재수정

**수정 파일**:
- `src/components/common/AppGate.tsx` — `useState` 초기값 `typeof window` 분기 제거 → 항상 `false` + `useEffect`로 localStorage 읽기
- `e2e/api-reduction.spec.ts` — hydration/React 에러 무시 필터 (`!e.includes("hydrat") && !e.includes("Minified React error")`) 제거

**주요 변경**:
- SSR에서 `guestMode=false` → 랜딩 렌더링, CSR에서 localStorage로 `guestMode=true` → children 렌더링 — 완전히 다른 HTML 트리로 hydration mismatch 발생
- `useState` 초기값을 서버/클라이언트 동일하게 `false`로 통일, 마운트 후 `useEffect`에서 localStorage 읽기
- e2e 테스트에서 hydration 에러를 의도적으로 무시하던 필터 제거하여 향후 regression 방지
- Playwright smoke 테스트 12개 전체 통과 확인 (9개 라우트 + DOM 구조 3개)

---

## Error Log

<!-- 에러 요약 테이블. 상세 내용은 findings.md의 Issues Encountered에 기록합니다. -->

| Timestamp | Error | Attempt | Resolution |
| --------- | ----- | ------- | ---------- |
| 2026-02-17 | MongoDB build failure | 1 | lazy rejection Promise 패턴 |
| 2026-02-17 | useCallback 무한루프 | 1 | effect에서 직접 처리 |
| 2026-02-18 | Strict Mode AbortController | 1 | cancelled 플래그 패턴 |
| 2026-02-18 | Spotify 429 rate limit | 3 | spotifyFetch 직렬 큐 + API 통합 |
| 2026-02-18 | 플레이리스트 429 지속 | 3 | 앨범 패턴 통일 + Retry-After 존중 |
| 2026-02-18 | MarqueeText 불안정 | 2 | key prop + overflow 전환 금지 |
| 2026-02-18 | Turbopack fs import | 1 | fs 사용 금지, console.error 대체 |
| 2026-02-19 | Spotify fields 문법 오류 | 1 | `tracks(total)` 괄호 표기 |
| 2026-02-26 | rAF state 무한루프 | 1 | useRef + 250ms sync |
| 2026-03-19 | CSP frame-ancestors localhost 미포함 | 1 | localhost:3000 추가 |
| 2026-03-20 | React #418 hydration mismatch (AppGate) | 1 | useState 초기값 통일 + useEffect |
| 2026-12-03 | CI typecheck 실패 (`@/static/img/logo.svg` 모듈 없음) | 1 | gitignore된 `next-env.d.ts`가 없어서 발생 → `next typegen` 후 tsc 실행 |

## Phase 60: handlebars 보안 취약점 패치 ✅

### 2026-03-30 - GHSA-3mfm-83xf-c92r (handlebars @partial-block JS 주입)

**수정 파일:**
- `package.json` — overrides 추가 (handlebars >=4.7.9)
- `package-lock.json` — handlebars 4.7.8 → 4.7.9

**주요 변경:**
- standard-version → conventional-changelog-writer → handlebars 의존 체인의 보안 취약점 패치
- npm overrides로 간접 의존성 강제 업그레이드

## Phase 61: 전체 의존성 최신화 + 취약점 25건 패치 ✅

### 2026-12-03 - package.json 전체 업데이트 + npm audit 0건

**수정 파일:**
- `package.json` — 직접 의존성 16개 버전 범위 상향
- `package-lock.json` — 직접/전이 의존성 갱신

**주요 변경:**
- dependencies: next 16.2.1 → 16.5.0, next-auth 4.24.13 → 4.24.15, react/react-dom 19.2.4 → 19.3.1, mongodb 7.1.0 → 7.9.1, @tailwindcss/postcss 4.2.2 → 4.3.5, react-icons 5.6.0 → 5.7.0
- devDependencies: eslint 10.1.0 → 10.16.0, eslint-config-next 16.2.1 → 16.5.0, @playwright/test 1.58.2 → 1.65.2, postcss 8.5.8 → 8.5.34, autoprefixer 10.4.27 → 10.7.1, tailwindcss 4.2.2 → 4.3.5, @types/node 25.5.0 → 25.9.12, @types/react 19.2.14 → 19.3.3, @types/react-dom 19.2.3 → 19.3.0
- `npm audit fix`로 전이 의존성(lodash, nanoid, minimatch, sharp, source-map-js, uuid, zod, handlebars) 패치
- 보류: typescript 7.x (typescript-eslint peer가 `<6.1.0`), @types/node 26.x

**Test Results:**
- `npm audit` → found 0 vulnerabilities (이전 25건: critical 4, high 8, moderate 12, low 1)
- `npx tsc --noEmit` → 통과
- `npm run build` → 성공
- `npm run lint` → 0 errors, 49 warnings (flat config 전환 후)
- e2e는 미실행

### 2026-12-03 - lint 스크립트 복구 (ESLint flat config 전환)

**수정 파일:**
- `eslint.config.mjs` — 신규 (eslint-config-next/core-web-vitals flat config)
- `.eslintrc.json` — 삭제 (ESLint 10 미지원)
- `package.json` — lint 스크립트 `next lint` → `eslint .`
- `src/app/for-you/page.tsx` — greeting `useState`/`useEffect`를 early return 위로 이동 (rules-of-hooks 위반 수정)
- `src/app/listen-together/[code]/page.tsx` — "돌아가기" `<a>` → `<Link>`

**주요 변경:**
- Next 16에서 `next lint`가 제거되어 ESLint CLI 직접 호출로 변경
- eslint-plugin-react-hooks v7의 React Compiler 계열 규칙 4종은 기존 코드에 44건 걸려 warn으로 낮춤 (점진 정리 대상)

## Phase 62: 전수조사 후속 조치 ✅

### 2026-12-03 - 보안·재생 버그·설정·문서 일괄 수정

**신규 파일:**
- `src/lib/validate.ts`, `src/lib/rateLimit.ts`, `src/lib/mongoIndexes.ts` — 서버 입력 검증 / 인메모리 호출 제한 / 인덱스 보장
- `src/lib/clientStorage.ts`, `src/lib/a11y.ts` — 로그아웃 시 저장소 정리 / 키보드 활성화 헬퍼
- `src/components/common/SessionGuard.tsx`, `LoginRequired.tsx`, `src/components/player/PlayerErrorToast.tsx`
- `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx`
- `public/offline.html`, `.env.example`, `.github/workflows/ci.yml`, `.github/dependabot.yml`

**주요 수정 파일:**
- `src/app/api/**` (라우트 다수) — ID/enum/길이 검증, spotifyId 기반 캐시 키, 호출 제한, 오류 상태 코드 정리
- `src/lib/auth.ts`, `getAuthToken.ts`, `spotify.ts`, `weather.ts`, `recommend.ts`, `forYouBase.ts`, `playlistFallback.ts`
- `src/lib/playerContext.tsx` — 종료 감지/다음 곡 로직, 토큰 갱신 시 재생 유지, 오류 노출
- `src/app/page.tsx`, `for-you`, `report`, `playlist/[id]`, `album/[id]`, `artist/[id]`, `blend/[code]`, `listen-together/[code]`
- `src/components/**` — Pip, LyricsPanel, LibraryMenu, UserMenu, Volume, MoodyQuiz, 플레이어 컴포넌트 aria-label 등
- `public/sw.js`, `public/manifest.json`, `next.config.mjs`, `package.json`, `e2e/*.spec.ts`
- `README.md`, `docs/spec.md`, `docs/plan.md`, `CLAUDE.md`

**삭제:**
- 미사용 컴포넌트 11개(Rotate, Toggle, Click, ToggleCover, GenreChart, VisualizerOverlay, AddToPlaylistMenu, AutoMoodToggle, WeatherBadge, LandingScreen, CrossfadeSlider), `src/app/signin`, `playwright.e2e.config.ts`, 미사용 이미지 4개

**Test Results:**
- `npx tsc --noEmit` → 통과
- `npm run lint` → 0 errors, 21 warnings (이전 49)
- `npm run build` → 성공
- `npm audit` → 0 vulnerabilities
- 프로덕션 빌드를 임시 포트로 기동: 주요 페이지 200, `/signin` 404, 잘못된 좌표 `/api/weather` 400, 비로그인 `/api/playlists/*` 401, `/offline.html`에 Next 청크·토큰 없음, CSP에 localhost 미포함 확인
- e2e: 소스 검사 14개 통과, 브라우저 테스트 17개는 Playwright 1.65.2용 브라우저 미설치로 미실행
- 재생 로직 시뮬레이션(가짜 Spotify SDK + 네트워크 모킹, 실제 Chrome, 프로덕션 빌드): 15/15 통과
  - 연속 재생이 한 곡씩 넘어가고 마지막 곡 뒤 멈춤 / 복원된 곡이 재생 버튼으로 시작
  - rAF가 돌지 않는 상태(숨겨진 탭 모사)에서도 곡 넘김
  - SDK 종료 이벤트로 정확히 한 곡 넘김, 곡 중간 정지는 종료로 오인하지 않음
  - 재생 중 반복 모드 변경 반영, 전체 반복 1곡, 마지막 곡에서 '다음' 무동작
  - 토큰 갱신 시 플레이어 재생성·곡 재시작 없음 + 이후 요청은 새 토큰 사용
  - 재생 실패(403) 시 안내 문구 표시
- 실제 Spotify 계정 재생 확인 (프로덕션 배포 후 Chrome, 재생 요청 7건 모두 204):
  - 복원된 곡이 재생 버튼으로 시작, 일시정지/재개
  - 곡 종료 시 정확히 한 곡씩 넘어감 (3회 연속, 연쇄 스킵 없음)
  - `requestAnimationFrame`을 멈춘 상태에서도 다음 곡으로 넘어감
  - 재생 중 켠 한 곡 반복이 곡 종료 시 적용됨
  - 큐 마지막 곡 종료 후 정지(재재생 없음), 마지막 곡에서 '다음' 무동작
  - 미확인: 실제로 숨겨진 탭의 타이머 스로틀, 1시간 경과 후 토큰 갱신

## Phase 63: MongoDB 연결 불가 대응 ✅

### 2026-12-03 - 온보딩 반복 / 500 에러 원인 확인 및 방어 처리

- 증상: 로그아웃 후 재로그인하면 Moody 온보딩 질문이 매번 다시 나옴, `/api/user/preferences`·`/api/mood-history` 500, 페이지 로딩 지연
- 원인: 프로덕션 `MONGODB_URI`가 가리키는 Atlas 클러스터 호스트가 DNS에서 조회되지 않음 (`querySrv ENOTFOUND`, `dig` 결과 NXDOMAIN) → DB를 쓰는 모든 API 실패
  - 저장(PUT)도 조회(GET)도 실패 → 서버에 온보딩 완료 기록이 없음
  - Phase 62 이전에는 `moodify_onboarding_done` localStorage 값이 로그아웃 후에도 남아 문제를 가리고 있었음 (Phase 62에서 로그아웃 시 저장소 정리 추가)
  - 서버 캐시(Mongo)도 전부 실패해 매 요청이 Spotify를 새로 호출 → 로딩 지연
- 코드 조치:
  - `src/app/page.tsx` — preferences 조회 실패(null)면 온보딩을 띄우지 않음
  - `src/lib/prefetch.ts` — 실패 후 15초 재요청 차단
  - `src/lib/mongodb.ts` — 연결 실패 promise에 catch 부착 (`unhandledRejection` 로그 제거)
- 검증: `npm run typecheck` 통과, `npm run lint` 0 errors / 21 warnings
- 남은 일: Atlas 클러스터 복구 또는 새 클러스터 연결 문자열로 Vercel 환경 변수 교체 (사용자 작업), 복구 후 재확인

## Phase 64: MongoDB → Supabase PostgreSQL 전환 ✅

### 2026-12-03 - DB 계층 교체

- 배경: Atlas 클러스터 호스트가 사라져 DB 전체가 불통 (Phase 63) → 복구 대신 Supabase Postgres로 전환
- 설계:
  - 전용 스키마 `moodify` (같은 Supabase 프로젝트의 다른 테이블과 분리, API 비노출)
  - `postgres` 드라이버로 서버에서 직접 SQL, `DATABASE_URL`은 Transaction pooler(6543) + `prepare: false`
  - `user_preferences`는 문서 형태를 유지(jsonb)해 API 응답 형태 변화 없음. 쓰기는 트랜잭션 + 행 잠금(read-modify-write)
  - `mood_history`/`listening_history`/`rooms`/`blends`는 컬럼 테이블. 방 참가·블렌드 완료·무드 중복 방지는 조건을 where에 넣은 단일 문장
  - Mongo TTL 인덱스 대체: 조회 시 `expires_at > now()` 필터 + 생성 시 만료 행 삭제
  - 모든 테이블 RLS 활성화(정책 없음) + anon/authenticated 권한 회수
- 추가: `supabase/migrations/0001_moodify_schema.sql`, `src/lib/db/{client,preferences,moodHistory,listeningHistory,rooms,blends}.ts`
- 수정: API 라우트 12개, `src/app/about/page.tsx`, `.env.example`, `.github/workflows/ci.yml`, `package.json`/`package-lock.json`, README·CLAUDE.md·docs
- 삭제: `src/lib/mongodb.ts`, `src/lib/mongoIndexes.ts`
- 검증:
  - PGlite(내장 Postgres)에 스키마 SQL을 2회 적용(idempotent) 후 DB 모듈 22개 검사 통과 — 설정 병합/온보딩 저장, 무드 중복 방지, 재생 기록 중복·정렬, 방 생성·참가(정원 8)·호스트 전용 수정/삭제·만료, 블렌드 선착 반영·만료, RLS 5개 테이블
  - `npm run typecheck`, `npm run lint`(0 errors / 21 warnings), `npm run build`, `npm audit` 0건
  - 미확인: 실제 Supabase(pooler 경유) 연결, 로그인 상태의 API 호출 — 스키마 적용과 환경 변수 설정 후 확인 필요
- 프로덕션 확인 (PR #5 머지 후 배포, 로그인 세션으로 호출):
  - `/api/user/preferences`, `/api/mood-history`, `/api/user/blacklist`, `/api/rooms`, `/api/weekly-recap` 모두 200 (0.6~2.1초)
  - `PUT /api/user/preferences` 200, 이후 조회에서 저장된 행 확인
  - 새 배포의 런타임 error 로그 0건
  - 미확인: 온보딩 완료 → 로그아웃 → 재로그인 흐름을 화면에서 직접 확인하지는 않음

## Phase 65: 페이지 전환 지연 개선 ✅

### 2026-12-03 - 함수 리전·중복 요청·프리페치 정리

- 측정(변경 전, 프로덕션 로그인 세션):
  - 정적 파일 약 35ms / 페이지 전환(RSC)·DB 없는 API 약 220ms / DB 쿼리 1개 API 약 580ms / 2개 약 950ms
  - `/for-you` 진입 시 마지막 API 완료까지 약 3.3초, `user/preferences` 3회 동시 호출(1.7~2.9초), 플레이리스트 RSC 프리페치 약 20건
  - `x-vercel-id: icn1::iad1` → 함수 실행 리전이 미국 동부
- 조치:
  - `vercel.json` — `regions: ["icn1"]`
  - `src/components/menu/UserMenu.tsx`, `src/hooks/useMoodyNickname.ts` — `fetchPreferences()` 공유 캐시 사용
  - `UserMenu`/`LibraryMenu`/`playerContext` — preferences 저장 성공 시 `invalidatePreferences()`
  - `/playlist|artist|album/[id]` 링크 22곳 `prefetch={false}` (15개 파일)
  - `src/app/loading.tsx` 추가
- 검증: `npm run typecheck`, `npm run lint`(0 errors / 21 warnings), `npm run build`
- 재측정(PR #7 배포 후, 같은 방법):
  - `x-vercel-id: icn1::icn1` (함수가 서울에서 실행)
  - 세션 API 약 220ms → 약 30ms, 페이지 전환(RSC) 약 220ms → 50~120ms
  - DB API: `preferences` 580 → 약 85ms, `blacklist` 580 → 약 35ms, `rooms` 580 → 약 45ms, `mood-history` 950 → 약 40ms
  - 진입 시 `user/preferences` 호출 3회 → 1회, RSC 프리페치 약 20건 → 6~9건
  - Spotify를 거치는 API는 캐시 없을 때 250~550ms, 캐시 있을 때 20~50ms
  - 남은 문제: 배포 직후 캐시가 빈 인스턴스에서 `for-you/core` 첫 호출 2.8초, 페이지 자체 요청과 겹친 호출은 14.7초 (Spotify 동시 2개 제한 + 호출 다수 + 인스턴스별 메모리 캐시). 이번 범위에서는 조치하지 않음

## Phase 66: 추천 API 캐시를 DB에도 저장 🔄

### 2026-12-03 - 인스턴스 간 공유 캐시

- 배경: 서버 메모리 캐시는 인스턴스별이고 배포 시 비워짐 → 캐시가 빈 인스턴스에서 `for-you/core` 첫 호출 2.8초(겹치면 14.7초). Spotify 호출 수 자체를 줄여 rate limit 여유도 확보
- 설계: `getSharedCache`는 메모리 → DB 순으로 조회하고 DB 적중분은 메모리에 최대 5분 올림. `setSharedCache`는 둘 다에 저장. DB 오류(테이블 없음 포함)는 삼키고 5분간 DB 캐시를 건너뜀. 만료 행은 저장 시 2% 확률로 정리
- 추가: `supabase/migrations/0002_api_cache.sql`, `src/lib/db/apiCache.ts`
- 수정: `src/lib/cache.ts`, `src/lib/forYouBase.ts`, `src/lib/playlistFallback.ts`, `src/app/api/for-you/{core,artists,sections}/route.ts`, `src/app/api/report/route.ts`
- 검증: PGlite에서 DB 캐시 모듈 검사 통과, `npm run typecheck`, `npm run lint`(0 errors / 21 warnings), `npm run build`
- 미확인: 실제 Supabase에서의 동작과 응답 시간 (SQL 실행·배포 후 확인)
- Spotify rate limit 자체는 그대로 존재 — 코드의 보호 장치(동시 2개, 429 시 30초 쿨다운)는 유지. 429는 로그에 남지 않아 현재 제한 여부를 로그로는 확인할 수 없음

## Phase 67: 아티스트 페이지 앨범 누락 수정 + 플레이리스트에 추가 🔄

### 2026-12-03 - Spotify limit 제한 대응, 곡 추가 버튼

- 증상: 아티스트 페이지에 앨범이 하나도 안 보임, 곡을 플레이리스트에 추가할 방법이 없음(추천 곡 영역 제외)
- 원인(프로덕션에서 Spotify 직접 호출로 확인):
  - `/artists/{id}/albums?limit=50` → 400 `Invalid limit` (10은 200, 11·20은 400)
  - `/search?limit=20` → 400 (10은 200)
  - `/artists/{id}/top-tracks` → 403
  - `/artists/{id}` 응답 필드: `external_urls, href, id, images, name, type, uri` (genres/followers/popularity 없음)
  - 플레이리스트 추가 API(`POST /api/playlists/[id]/tracks`)는 이미 있었으나 UI가 `PlaylistRecommendations`에만 있었음
- 추가: `src/components/playlist/AddToPlaylistButton.tsx`
- 수정: `src/app/api/artists/[id]/route.ts`, `src/app/api/playlists/[id]/tracks/route.ts`, `src/app/artist/[id]/page.tsx`, `src/app/album/[id]/page.tsx`, `src/components/search/SearchResults.tsx`, `src/components/recommend/TrackList.tsx`
- 검증: `npm run typecheck`, `npm run lint`(0 errors / 21 warnings), `npm run build`
- 외부 정보 보충 (Spotify 대체 API 조사 후 결정):
  - 조사 결과: 전체 재생까지 대체 가능한 곳은 Apple Music(MusicKit, 유료 개발자 계정)뿐. Deezer는 신규 앱 등록 중단, TIDAL은 전체 재생 미확인 → 재생·플레이리스트는 Spotify 유지, 빠진 정보만 보충
  - 장르: 기존 `getMusicBrainzTags` 재사용 (export)
  - 비슷한 아티스트: Deezer 공개 엔드포인트(`/search/artist`, `/artist/{id}/related`, 키 불필요). Spotify ID가 없어 클릭 시 `/search?q=이름`으로 이동
  - Deezer `/artist/{id}/top`은 호출 지역에 따라 결과가 달라(로컬에서 1곡) 인기 곡 용도로는 쓰지 않음 → 최신 발매작 수록곡으로 보충
  - 추가: `src/lib/artistExtras.ts` / 수정: `src/lib/spotify.ts`, `src/types/artist.ts`, `next.config.mjs`(Deezer 이미지 호스트)
  - 확인: `getRelatedArtists` 실호출 — IU 8명, NewJeans 8명, 없는 이름·빈 문자열 0명

### 2026-12-03 - 프로덕션 화면 확인 및 발견 문제 수정

- 확인 방법: 로그인된 Chrome으로 프로덕션에서 직접 조작. 곡 추가는 새로 만든 `Moodify 테스트` 플레이리스트에만 실행(Blueming, Bye, Summer 2곡). 모바일은 Chrome 창 크기 조절이 안 돼 로컬 서버(3111) + Playwright 390px + 가짜 세션/API로 확인
- 정상 확인: 앨범 44개(앨범 6·싱글 38), 비슷한 아티스트 8명과 이미지, 깨진 이미지 0, 콘솔 에러 0, 추가 메뉴 위치(아래 공간 부족 시 위로), 실제 추가(`/api/playlists/{id}`에서 곡 확인), 토스트
- 발견·수정:
  - 곡 6개만 표시 — 보충 대상이 최신 발매작 2개(둘 다 2곡짜리 싱글)뿐이었음 → 최신 2개 + 정규 앨범 순으로 최대 5개(`MAX_FILL_ALBUMS`), 캐시 키 `artist:v3`
  - 첫 방문 장르 없음 — MusicBrainz가 실패한 결과가 그대로 캐시됨 → 장르 또는 비슷한 아티스트가 비면 10분(`PARTIAL_CACHE_TTL`)만 캐시
  - 생성 직후 새로고침하면 플레이리스트가 사라짐 — `/api/playlists` 메모리 캐시가 인스턴스별이라 캐시를 지운 인스턴스 외에는 옛 목록 반환 → 변경 응답에 `moodify_pl_dirty` 쿠키(시각)를 남기고, 목록·상세 캐시는 그 시각 이후에 만들어진 것만 사용 (`src/lib/playlistDirty.ts`)
  - 사이드바 곡 수 미갱신 → `playlist-tracks-changed` 이벤트
  - 추가 메뉴 첫 로딩 지연 → localStorage `moodify_playlists` 먼저 표시
  - 모바일 곡 행 제목 칸 102px → 재생 시간 `hidden sm:block`, 그리드 열 조정 (194px)
- 테스트 중 착오: Playwright `getByRole('button', {name})`가 곡 행(`role="button"`)까지 잡아 행을 눌렀음 — 기능 문제 아님. 버튼은 `button[aria-label]`로 지정해야 함
- 추가: `src/lib/playlistDirty.ts`
- 수정: `src/app/api/artists/[id]/route.ts`, `src/app/api/playlists/route.ts`, `src/app/api/playlists/[id]/route.ts`, `src/app/api/playlists/[id]/tracks/route.ts`, `src/app/api/playlists/[id]/edit/route.ts`, `src/app/api/playlists/[id]/unfollow/route.ts`, `src/app/api/playlists/create/route.ts`, `src/app/artist/[id]/page.tsx`, `src/app/album/[id]/page.tsx`, `src/components/menu/LibraryMenu.tsx`, `src/components/playlist/AddToPlaylistButton.tsx`
- 검증: `tsc --noEmit` 통과, 변경 파일 eslint 0 errors (기존 경고 1), 로컬에서 사이드바 곡 수 0곡 → 1곡, 모바일 행 폭 확인
- 배포 후 재확인(PR #11, c28c75f): IU 곡 10개(LILAC·Flu·Coin·Hi spring Bye 추가됨), 첫 방문에 장르 표시, 추가 메뉴 즉시 표시, LILAC 추가 직후 사이드바 3곡, 상세 API 3곡

### 2026-12-03 - 새로고침 후 곡 수가 옛 값으로 돌아가는 문제

- 증상: 곡 추가 직후 사이드바는 3곡인데 새로고침하면 2곡
- 원인: 캐시가 아니라 Spotify — `/api/playlists`가 Spotify를 새로 불러도(294ms) `/me/playlists`의 곡 수가 추가 1분 뒤에도 2. 플레이리스트 개별 조회(`?fields=items.total`)는 바로 반영됨
- 수정: `moodify_pl_dirty` 쿠키 값을 `시각:id,id`로 바꿔 최근 곡 수가 바뀐 플레이리스트(최대 5개)를 기억하고, 목록을 새로 만들 때 그 플레이리스트만 개별 조회 값으로 덮어씀
- 수정: `src/lib/playlistDirty.ts`, `src/app/api/playlists/route.ts`, `src/app/api/playlists/[id]/tracks/route.ts`, `src/app/api/playlists/[id]/edit/route.ts`, `src/app/api/playlists/[id]/unfollow/route.ts`, `src/app/api/playlists/create/route.ts`
- 검증: `tsc --noEmit`, `npm run build`
- 배포 후 재확인(PR #12, 8b41182): Love wins all 추가 → 사이드바 3곡 → 4곡, `/api/playlists` 6회 모두 4, 다른 페이지로 새로 이동 2회 후에도 4곡
- 테스트 플레이리스트 `Moodify 테스트`에 4곡(Blueming, Bye, Summer, LILAC, Love wins all) 남아 있음
- 미확인: 플레이리스트를 새로 만든 직후 새로고침(재현 테스트 안 함), 추천 목록·앨범 페이지의 추가 버튼 직접 클릭

### 2026-12-18 - Dependabot PR 3건 검토

- PR #16 (minor/patch 6개): lint 0 errors / 21 warnings, typecheck, build, `npm audit --audit-level=high` 통과(moderate 1건: semver), 프로덕션 빌드 기동 후 주요 경로 200 확인. 로그인·DB·재생은 로컬에서 확인 안 함
- PR #16 병합(d10dc36)
- PR #14 (typescript 7.0.2): typescript-eslint 미지원으로 CI lint 실패 → 닫음
- PR #17 (@types/node 26): CI는 통과하지만 런타임이 Node 24 → 닫음
- 수정: `.github/dependabot.yml`, `docs/tasks.md`, `docs/findings.md`, `docs/progress.md`

### 2026-12-18 - TypeScript 6.0.3 업데이트

- PR #16 배포 후 프로덕션 확인(로그인된 Chrome): 세션 유지, DB 조회 API 3개 200, 플레이리스트 목록·상세, 재생·다음 곡·일시정지 정상. 새 로그인과 DB 저장은 확인 안 함
- PR #19 병합(ce0e919): @types/node 25.9.13, @types/react 19.3.4
- PR #20: TS 6에서 `playerContext.tsx`의 `Spotify` 타입을 찾지 못해 typecheck 실패 → `tsconfig.json` `types`에 `node`, `spotify-web-playback-sdk` 명시
- `0002_api_cache.sql`은 보류 — 연결된 Supabase 프로젝트 2개에서 `moodify` 테이블이 보이지 않아 대상 확인 필요
- 검증: lint 0 errors / 21 warnings, typecheck, build, `npm audit --audit-level=high` 통과
- 수정: `package.json`, `package-lock.json`, `tsconfig.json`, `docs/tasks.md`, `docs/findings.md`, `docs/progress.md`

### 2026-12-18 - 추천 API DB 캐시 테이블 적용 (Phase 66)

- 사용자가 프로덕션 DB에 `0002_api_cache.sql` 실행
- 확인: 추천 페이지를 연 뒤 `moodify.api_cache`에 6건 저장(for-you artists·sections·core·base·toptracks, playlist-fallback), 실행 이후 `relation "moodify.api_cache" does not exist` 오류 없음
- 남음: 새 인스턴스에서 추천 API 첫 응답 시간 확인
- 수정: `docs/tasks.md`, `docs/progress.md`

## 5-Question Reboot Check

<!-- 5개 모두 답할 수 있으면 작업 재개 가능. -->

작업 재개 시 이 질문들로 컨텍스트 복구:

| Question | Answer |
| -------- | ------ |
| 1. 현재 어느 단계인가? | Phase 69 완료 / Phase 67 프로덕션 확인·수정 완료 (미적용 화면만 남음) / Phase 66은 첫 응답 시간 확인만 남음 |
| 2. 다음에 할 일은? | 통계·플레이리스트 상세·재생 중 패널에 추가 버튼, for-you/core 콜드 지연 원인 추적, e2e 브라우저 테스트 재실행 |
| 3. 목표는? | Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트 |
| 4. 지금까지 배운 것? | findings.md 참고 |
| 5. 완료한 작업은? | Phase 1~65 완료, Phase 66·67 코드 조치 완료 (위 내용 참고) |
