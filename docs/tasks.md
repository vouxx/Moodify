# Tasks: Moodify

<!-- Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트 작업 추적 -->

## Goal

Moody AI 캐릭터가 시간대/날씨/기분을 분석하여 맞춤 음악을 추천하는 풀스택 스트리밍 사이트 완성. Spotify Web API 기반 검색/재생/플레이리스트/리포트/모바일/PWA 기능 포함.

## Current Phase

<!-- 현재 진행 중인 단계를 표시합니다. 이모지: 🔄 진행 중, ✅ 완료, ⏸️ 대기 -->

✅ Phase 69 — TypeScript 6 업데이트 완료 · 🔄 Phase 67 — 프로덕션 확인·수정 완료, 미적용 화면(통계·플레이리스트 상세·재생 중 패널)만 남음 · Phase 66은 캐시 테이블 적용 완료, 첫 응답 시간 확인만 남음

## Phases

<!-- 각 단계의 작업을 체크박스로 관리합니다. -->

### Phase 1: 프로젝트 기반 정리 ✅
- [x] 워크플로우 적용 (CLAUDE.md + docs/)
- [x] 기능 명세 및 구현 계획 작성
- [x] 메타데이터/타이틀 변경 (Moodify)
- [x] Spotify OAuth 토큰 플로우 정비 (auth.ts 변환, 타입 선언)
- [x] OpenWeatherMap API 키 .env 추가

### Phase 2: API 레이어 ✅
- [x] Spotify API 유틸 - 장르 목록 / 추천 트랙 조회
- [x] OpenWeatherMap API 유틸 - 현재 날씨 조회
- [x] 조건-장르 매핑 로직 구현 (mood/weather/feeling → params)
- [x] API 라우트 (/api/recommendations, /api/weather)

### Phase 3: 추천 UI ✅
- [x] 메인 페이지 - 조건 선택 카드 UI (MoodSelector, FeelingSelector)
- [x] 메인 페이지 - 날씨 배지 (WeatherBadge)
- [x] 메인 페이지 - 추천 트랙 리스트 UI (TrackList)
- [x] 오른쪽 사이드바 - 날씨 위젯 + 추천 가이드

### Phase 4: 플레이어 연동 ✅
- [x] PlayerContext 상태 관리 (queue, currentTrack, isPlaying, progress, volume)
- [x] 추천 트랙 → 플레이어 재생 연결 (HTML5 Audio + preview_url)
- [x] 재생/일시정지, 이전곡/다음곡, 셔플, 반복 컨트롤
- [x] 트랙 프로그레스바 + 볼륨바 연동
- [x] 앨범 커버 + 트랙 정보 동적 표시

### Phase 5: 마무리 ✅
- [x] 반응형 대응 (모바일/태블릿/데스크탑)
- [x] 에러 핸들링 (401, 500, 네트워크, 빈 결과)
- [x] 로딩 상태 (세션, 날씨, 추천, 스켈레톤)
- [x] preview_url 없는 트랙 비활성화 처리
- [x] 초기화 버튼 추가
- [x] 전체 패키지 최신화 (Next.js 16 + React 19 + Tailwind 4)
- [x] 보안 취약점 0개 달성
- [x] 빌드 성공 확인

### Phase 6: 10대 기능 확장 ✅

#### F10. MongoDB 기반 ✅
- [x] MongoClient 싱글턴 (`src/lib/mongodb.ts`)
- [x] UserPreferences 타입 (`src/types/user.ts`)
- [x] 유저 설정 API (`/api/user/preferences`)

#### F1. 검색 ✅
- [x] Spotify Search API 프록시 (`/api/search`)
- [x] 검색 상태/디바운스 훅 (`useSearch.ts`)
- [x] Header 검색바 + 드롭다운 (`SearchBar.tsx`)
- [x] 검색 결과 페이지 (`/search`) — 카테고리 탭
- [x] Header에 SearchBar 추가
- [x] NavigationMenu에 "검색" 링크 추가

#### F5. 공유 ✅
- [x] Share 버튼 (Web Share API + clipboard 폴백)
- [x] Toast 알림 시스템 (ToastProvider Context)
- [x] Player 트랙 정보에 공유 버튼 추가

#### F2. 최근 재생 기반 추천 ✅
- [x] 최근 재생 → 장르 추출 → 추천 API (`/api/recently-played-recommendations`)
- [x] RecentlyPlayedRecommendations 수평 스크롤 카드

#### F6. 통계 대시보드 ✅
- [x] 탑 트랙/아티스트 API (`/api/stats/top-tracks`, `/api/stats/top-artists`)
- [x] 통계 페이지 (`/stats`) + 기간 선택기
- [x] 탑 트랙 목록 + 탑 아티스트 그리드 + 장르 바 차트
- [x] NavigationMenu에 "통계" 링크 추가

#### F3. 다크/라이트 테마 ✅
- [x] ThemeProvider (`themeContext.tsx`) + localStorage 영속화
- [x] ThemeToggle 버튼 (해/달 아이콘)
- [x] `globals.css`에 `html.light` CSS 변수 오버라이드
- [x] layout.tsx에 ThemeProvider 래핑
- [x] Header에 ThemeToggle 추가

#### F4. 플레이리스트 CRUD ✅
- [x] 플레이리스트 생성 API (`/api/playlists/create`)
- [x] 트랙 추가/제거 API (`/api/playlists/[id]/tracks`)
- [x] 편집 API (`/api/playlists/[id]/edit`)
- [x] CreatePlaylistModal + AddToPlaylistMenu + SaveAsPlaylistButton
- [x] auth.ts에 playlist-modify scope 추가
- [x] LibraryMenu에 "새 플레이리스트" 버튼 추가
- [x] 홈 페이지에 "플레이리스트로 저장" 버튼

#### F8. AI 자동 무드 감지 ✅
- [x] 규칙 기반 자동 무드 감지 (`autoMood.ts`)
- [x] AutoMoodToggle 컴포넌트
- [x] 홈 페이지 자동/수동 모드 통합

#### F7. 크로스페이드 ✅
- [x] useCrossfade 훅 (requestAnimationFrame 볼륨 램프)
- [x] CrossfadeSlider (0~12초)
- [x] playerContext에 crossfadeDuration 상태 추가

#### F9. 같이 듣기 ✅
- [x] ListeningRoom 타입 (`room.ts`)
- [x] 방 CRUD API (`/api/rooms`, `/api/rooms/[code]`, `/api/rooms/[code]/join`)
- [x] useListeningRoom 동기화 훅 (5초 폴링)
- [x] RoomStatus 참여자 표시 컴포넌트
- [x] 같이 듣기 페이지 (`/listen-together`, `/listen-together/[code]`)
- [x] NavigationMenu에 "같이 듣기" 링크 추가

### Phase 7: 홈 페이지 재구성 ✅
- [x] 홈 페이지를 AI 무드 추천 중심으로 재구성 (자동/수동 모드 탭)
- [x] `/for-you` 페이지 생성 (최근 재생 + 최근 기반 추천 + 장르 추천)
- [x] NavigationMenu에 "나를 위한 추천" 링크 추가
- [x] 빌드 성공 확인

### Phase 8: UX 개선 ✅
- [x] 셔플/반복 설정 기기 간 동기화 (MongoDB 저장/불러오기, 디바운스)
- [x] Header 뒤로가기/앞으로가기 버튼 동작 연결 (router.back/forward)
- [x] 재생 트리거 분리 (playId) — 페이지 이동 시 자동 재생 방지
- [x] 트랙 클릭 시 큐 회전 (클릭한 트랙부터 시작, 이전 트랙은 맨 뒤로)
- [x] 추천 fetch 시 글로벌 큐 미변경 — 트랙 클릭해야 큐/플레이어 교체

### Phase 9: Moody AI 캐릭터 + 퀴즈 추천 ✅
- [x] AI → "Moody" 캐릭터 브랜딩 (page.tsx, for-you/page.tsx, autoMood.ts)
- [x] 홈 페이지 날씨 배지 제거
- [x] 5문항 퀴즈 추천 시스템 ("Moody에게 물어보기" 탭)
  - [x] 퀴즈 질문/답변 타입 + 규칙 기반 매핑 (`moodyQuiz.ts`)
  - [x] 퀴즈 UI 컴포넌트 (`MoodyQuiz.tsx`) — 진행바, 뒤로가기, 리셋
  - [x] 홈 페이지 3모드 탭 (Moody 추천 / Moody에게 물어보기 / 직접 선택)
- [x] Gemini Flash AI 연동 (퀴즈 분석)
  - [x] `/api/moody-analyze` API 라우트 — Gemini 2.0 Flash 호출
  - [x] AI 실패 시 규칙 기반 폴백 자동 전환
  - [x] `.env`에 GEMINI_API_KEY 추가 + Vercel 환경변수 배포

### Phase 10: UI/UX 디자인 개선 ✅
- [x] 시작화면 배경 blob 애니메이션 강화 (속도 2.5배, 이동범위 확대, keyframe 4단계)
- [x] 시작화면 "Moodify" 타이틀 그라디언트 텍스트 + 애니메이션 (Rose→Pink→Serenity 순환)
- [x] 시작화면 등장 애니메이션 (아바타→타이틀→설명→버튼 순차 페이드인)
- [x] 시작화면 레이아웃 강약중강약 조정 (타이틀 5xl/6xl, 설명 축소, 버튼 강조)
- [x] 로고 리디자인 — Moody 글로우 링 SVG + 그라디언트 회전 애니메이션 + "Moodify" 텍스트
- [x] 전체 폰트 사이즈 정리
  - [x] 커스텀 사이즈 제거 (text-[10px]/[11px]/[12px] → text-xs 통일)
  - [x] 페이지 헤더 통일 (text-2xl sm:text-3xl)
  - [x] 서브텍스트 통일 (text-sm)
  - [x] 왼쪽 패널 LibraryItems 플레이리스트명 text-base → text-sm
- [x] 통계 페이지 TimeRangeSelector 선택 상태 색상 수정 (bg-white text-black → bg-accent text-white)
- [x] PiP 모드 UI 리디자인
  - [x] 앨범 커버 풀사이즈 정사각형 (280x280)
  - [x] 마우스 호버 시 오버레이 (트랙 정보 + 컨트롤 페이드인)
  - [x] 컨트롤 가운데 정렬

### Phase 11: Liquid Glass 리디자인 ✅
- [x] Apple Liquid Glass 위젯 스타일 적용 (반투명 유리 패널 + backdrop-blur)
  - [x] `.glass-panel` / `.glass-player` CSS 유틸리티 클래스
  - [x] 다크 모드 surface 불투명 → 반투명 변경
  - [x] 다크 모드 body 그라데이션 5레이어 강화
- [x] 레이아웃 간격 조정 (p-1.5 + gap-1.5)
- [x] 패널별 glass 적용 (LeftSide, DynamicBackground, RightSidePanel, Player)
- [x] 컬러 통일: 모든 active 상태 → text-pink (Shuffle, Repeat, Like, Lyrics, PlayList, DeviceConnect)
- [x] UserMenu 리디자인 (glass-panel 드롭다운 + 애니메이션)
- [x] LibraryMenu 스타일 통일 (배경 제거, text-lightgray, hover:bg-white/5)
- [x] 사이드바 접기 토글 slide-in 애니메이션
- [x] 리사이즈 핸들 radius 영역 내 제한
- [x] 스크롤바 clipping 수정 (margin-top/bottom)
- [x] 우측 패널 폭 확장 (280→320px), 플레이어 트랙 정보 영역 확장
- [x] 모든 페이지 now-playing indicator 통일 (TopTracksList, RecentlyPlayed, text-accent→text-pink)

### Phase 12: Spotify API 429 대응 + 호출 구조 최적화 ✅
- [x] `spotifyFetch` 유틸리티 — 429 자동 재시도 (최대 3회) + 직렬 큐 (100ms 간격)
- [x] 전체 15개 API 라우트에 `spotifyFetch` 적용
- [x] NextAuth debug 모드 끄기
- [x] React Strict Mode AbortController → cancelled 플래그 패턴 (8개 컴포넌트)
- [x] LibraryMenu 클라이언트 재시도 로직 (retry: true + 최대 5회)
- [x] `/api/for-you` 통합 엔드포인트 (14 → 5~7 Spotify 호출)
  - [x] 타입 정의 (`src/types/forYou.ts`)
  - [x] 통합 라우트 (`src/app/api/for-you/route.ts`)
  - [x] for-you 페이지 단일 fetch + props 전달
  - [x] RecentlyPlayed, GenreRecommendations, RecentlyPlayedRecommendations props 방식으로 변경
- [x] 기존 라우트 정리
  - [x] `/api/top-genres` — 불필요한 artists?ids= 호출 제거
  - [x] `/api/genre-recommendations` — 10분 캐시 추가
  - [x] `/api/recently-played-recommendations` — 5분 캐시 추가

### Phase 13: UX 폴리싱 + API 안정화 ✅
- [x] 시작화면 문구 변경 ("너를 위해 Spotify에서 딱 맞는 음악을 골라줄게")
- [x] 시작화면 Moodify 그라디언트 애니메이션 수정 (CSS animation 충돌 — span 분리)
- [x] MoodyAvatar 선 두께 조정 (dot 2.6배, glow 축소) + 컨테이너 크기 수정 (px → 2*r+dot)
- [x] 홈 페이지 레이아웃 재정비 (flex column, my-auto 수직 중앙, 요소 순서 조정)
- [x] 아티스트 페이지 데이터 미표시 수정
  - [x] top-tracks 403 → Search API 폴백
  - [x] albums 400 Invalid limit → limit 파라미터 제거
  - [x] 서버 캐시 5분 + 클라이언트 sessionStorage 캐시
- [x] API 호출 최적화
  - [x] React Strict Mode 비활성화 (useEffect 2회 실행 방지)
  - [x] spotifyFetch 재시도 3→2회, 대기 상한 5s→3s
  - [x] LibraryMenu 재시도 5→1회, sessionStorage 캐시 우선
  - [x] Playlists API 직렬 큐 제거 (큐 블로킹 방지)
  - [x] 아티스트/앨범/통계 페이지 sessionStorage 캐시 추가
- [x] 앨범 그리드 다크 배경 수정 (bg-[#181818] → bg-white/5)
- [x] MarqueeText 바운스 스크롤 컴포넌트
  - [x] 플레이어: 항상 애니메이션 (always prop)
  - [x] 바운스 애니메이션 (좌우 왕복, linear, 거리 비례 duration)
  - [x] key prop으로 트랙 변경 시만 재마운트
- [x] 패널 패딩 통일
  - [x] 왼쪽: pl-3 pr-3 py-4 (부모에서 일괄)
  - [x] 컨텐츠: px-4 md:px-8 py-4 (헤더와 동일)
  - [x] 오른쪽: pl-3 pr-4 py-4
- [x] 통계 페이지 표시 개수 확대 (트랙 20→50, 아티스트 15→50)

### Phase 14: 코드 최적화 + 리팩토링 ✅
- [x] 성능 최적화
  - [x] `next.config.mjs` — image formats (avif/webp) + optimizePackageImports (react-icons)
  - [x] `layout.tsx` — FullscreenPlayer, KeyboardShortcuts dynamic import
  - [x] `page.tsx` — MoodyQuiz, MoodyOnboarding, MoodyPreferences dynamic import
  - [x] `LibraryItems`, `SortableQueueItem` — React.memo 적용
- [x] 중복 유틸리티 추출
  - [x] `src/lib/utils.ts` 생성 — shuffle, getAlbumImage, calcGenreDistribution
  - [x] for-you, spotify.ts — shuffle 교체
  - [x] top-artists, top-genres, recently-played-recommendations — calcGenreDistribution 교체
  - [x] TopTracksList, TrackList, SearchResults, SearchBar, NowPlayingQueue — getAlbumImage 교체
- [x] API 라우트 정리
  - [x] stats/top-tracks, stats/top-artists — 5분 서버 캐시 추가
  - [x] cache.ts — LRU 제한 (MAX_ENTRIES 100) 추가
  - [x] tracks/like PUT/DELETE — try-catch 안전 처리
- [x] any 타입 제거
  - [x] useSearch.ts — SearchTrack, SearchArtist, SearchAlbum, SearchPlaylist 타입 정의
  - [x] SearchBar.tsx, SearchResults.tsx — 타입 적용, any 제거
  - [x] stats/page.tsx — result 타입 정의
  - [x] for-you/route.ts — topArtists 타입 정의
- [x] 대형 파일 리팩토링
  - [x] page.tsx — 중복 분석+추천 로직 `analyzeAndRecommend()` 통합 (599→536줄, -63줄)
- [x] CSS 정리
  - [x] globals.css — 미사용 keyframes 제거 (moody-float, pulse-glow)
- [x] 최종 빌드 검증 통과

### Phase 15: 레거시 정리 + API 호출 최적화 ✅
- [x] 버그 수정
  - [x] 플레이리스트 상세 429 에러 — spotifyFetch → 직접 fetch
  - [x] repeat "one" 한 번만 반복 — endHandledRef 리셋 추가
- [x] 레거시 코드 정리
  - [x] 미사용 파일 삭제 (token.ts, getProfile.js, useCrossfade.ts, TrackBar.tsx, Bar.tsx)
  - [x] axios 의존성 제거
  - [x] 디버그 console.log 제거 (playerContext 5개, top-genres 2개)
- [x] 의존성 최신화
  - [x] TypeScript 5.4.5 → 5.9.3
  - [x] tsconfig.json — allowJs 제거, target ES2017 → ES2022
- [x] Spotify API 호출 최적화
  - [x] spotifyFetch 큐 딜레이 200ms → 100ms
  - [x] for-you 장르 검색 통합 (5-7회 → 2회 OR 결합)
  - [x] artist 페이지 호출 병렬화 (artist+top-tracks Promise.all)
  - [x] albums/[id] 큐 제거 (직접 fetch)
  - [x] 캐시 추가: audio-features(10분), auto-recommend(3분), tracks/like(1분), search(30초), recommendations(3분)

### Phase 16: 플레이리스트 상세페이지 429 안정화 ✅
- [x] API 라우트 패턴 통일 — 앨범 상세페이지와 동일 구조로 변경
  - [x] `/api/playlists/[id]` 에러 처리: `200 + retry:true` → HTTP 에러 상태 코드 직접 반환
  - [x] 서버 캐시 TTL 3분 → 5분 통일
- [x] 클라이언트 패턴 통일 — 앨범 상세페이지와 동일 구조로 변경
  - [x] `useCallback` + `error` state + `retryCount` → `useEffect` 직접 사용
  - [x] `retry` 플래그 체크 → `res.status === 429` 직접 체크, 2회/3초 재시도
  - [x] 실패 시 간결한 텍스트 메시지
- [x] 서버 Retry-After 존중 — 429 시 Spotify `Retry-After` 헤더(최대 5초 cap)만큼 대기 후 1회 재시도
- [ ] 근본 원인 조사 — 앱 전체 API 호출량이 rate limit 초과, 추가 최적화 필요

### Phase 17: 직접 선택 모드 카테고리 확장 ✅
- [x] Mood 5→10 확장 (dreamy, dark, groovy, epic, nostalgic 추가)
- [x] Feeling 5→10 확장 (lonely, confident, sleepy, angry, adventurous 추가)
- [x] Situation 카테고리 추가 (10개: 공부, 드라이브, 요리, 데이트, 파티, 아침, 심야, 카페, 여행, 게임)
- [x] Genre 카테고리 추가 (12개: 팝, 록, 힙합, R&B, 재즈, 클래식, 일렉트로닉, 인디, 메탈, 포크, 어쿠스틱, K-Pop)
- [x] Region 카테고리 추가 (6개: 한국, 미국/영국, 일본, 중남미, 프랑스, 아프리카)
- [x] Decade 카테고리 추가 (7개: 2020년대~그 이전, Spotify year:YYYY-YYYY 검색 필터)
- [x] Tempo 카테고리 추가 (4개: 느린 75BPM, 보통 105, 빠른 135, 아주빠른 170)
- [x] Gemini 프롬프트 + 유효성 검증 확장 (moody-analyze)
- [x] 퀴즈 매핑 업데이트 (moodyQuiz.ts)
- [x] autoMood 라벨 맵 확장

### Phase 18: 나를 위한 추천 5대 기능 확장 ✅

#### 18-1. 숨겨진 보석 추천 ✅
- [x] SpotifyTrack에 popularity 필드 추가
- [x] for-you API에서 popularity < 40 필터링 (최대 10곡)
- [x] HiddenGems 컴포넌트 (수평 스크롤 트랙 카드)

#### 18-2. 관련 아티스트 트랙 추천 ✅
- [x] RelatedArtist에 topTracks 필드 추가
- [x] for-you API에서 관련 아티스트 상위 5명 트랙 검색
- [x] RelatedArtists 컴포넌트 강화 (아티스트 원형 + 대표곡 스크롤)

#### 18-3. 시간대별 리스닝 패턴 ✅
- [x] listeningPatterns.ts 순수 분석 함수 (5개 시간대)
- [x] ListeningPatterns 시각화 컴포넌트 (카드 + 인사이트)
- [x] for-you API에 분석 로직 추가, recently-played limit 50으로 확장

#### 18-4. 무드 히스토리 ✅
- [x] MongoDB mood_history 컬렉션 (POST 저장, GET 조회)
- [x] 중복 방지 (1분 이내 동일 mood+feeling+mode 스킵)
- [x] MoodHistory 자체 fetch 컴포넌트 (지난주 이맘때 + 타임라인)
- [x] MOOD_LABELS/FEELING_LABELS export 추가
- [x] 홈 페이지에서 추천 성공 시 fire-and-forget POST

#### 18-5. 음악 취향 리포트 ✅
- [x] /report 페이지 + /api/report API (10분 캐시)
- [x] TasteOverview (취향 요약 + 4개 스탯 카드)
- [x] GenreDiversity (다양성 점수 바 + 장르 분포)
- [x] MoodProfile (무드 분포 차트)
- [x] FunFacts (6개 뱃지 그리드)
- [x] NavigationMenu에 "취향 리포트" 링크 추가
- [x] 빌드 성공 확인

### Phase 19: 플레이리스트 전체 트랙 로딩 + 무한 스크롤 ✅
- [x] 플레이리스트 API — 100개 제한 해제, Spotify `next` URL 페이지네이션으로 전체 트랙 fetch
- [x] Spotify 응답 형식 다양성 대응 (`data.tracks` vs `data.items` 폴백)
- [x] `/playlists/{id}/tracks` 403 문제 해결 — 수동 URL 대신 Spotify `next` URL 사용
- [x] fetchWithRetry 유틸 함수 추출 (429 Retry-After 존중)
- [x] PlaylistTrackTable 무한 스크롤 (IntersectionObserver, 50개씩 렌더링)

### Phase 20: 모바일 UI + Moody 개인화 + For-You 확장 + 플레이리스트 분석 ✅

#### 20-1. 모바일 UI ✅
- [x] `MobileNav.tsx` — 하단 5탭 네비게이션 (홈/검색/추천/통계/보관함)
- [x] `MiniPlayer.tsx` — 미니 플레이어 (56px, 재생/일시정지/다음)
- [x] `MobileExpandedPlayer.tsx` — 풀스크린 확장 플레이어 (스와이프 닫기, 앨범 컬러)
- [x] `MobileBottomSpacer.tsx` — 하단 여백 (64px)
- [x] `MobileLibrary.tsx` — 보관함 모달 (플레이리스트 목록 + 캐시)
- [x] `layout.tsx` 모바일 레이어 통합 (pb-[60px], dynamic import)

#### 20-2. Moody 개인화 시스템 ✅
- [x] `moodyVoice.ts` — 8개 인사말 생성 함수 (시간대/닉네임/취향 기반, 한국어 조사 처리)
- [x] `useMoodyNickname.ts` — 닉네임 fetch + sessionStorage 캐시 훅
- [x] `MoodyMessage.tsx` — 아바타 + 메시지 재사용 컴포넌트
- [x] `estimateMood.ts` — 장르→무드 매핑 (60+ 키워드, 10가지 무드)
- [x] 홈/For-You 페이지에 Moody Voice 인사말 적용

#### 20-3. For-You 추천 4섹션 확장 ✅
- [x] `Rediscover.tsx` — 다시 들어볼까? (이전에 많이 듣던 곡 재발견)
- [x] `SimilarTracks.tsx` — 이 곡이 좋았다면 (유사 트랙 추천)
- [x] `NewReleases.tsx` — 신곡 알림 (좋아하는 아티스트 30일 내 신곡, NEW 뱃지)
- [x] `SeasonalTracks.tsx` — 계절 추천 (봄/여름/가을/겨울 장르 매핑)
- [x] `for-you/route.ts` — rediscover, similarTracks, newReleases, seasonalTracks 데이터 추가
- [x] `forYou.ts` 타입 확장 (NewRelease, rediscover, similarTracks, seasonalTracks 필드)

#### 20-4. 플레이리스트 분석 + 추천 ✅
- [x] `PlaylistAnalysis.tsx` — 상위 아티스트, 유니크 통계, 평균/총 시간, Moody AI 코멘트
- [x] `PlaylistRecommendations.tsx` — 상위 아티스트 기반 추천 + 바로 추가
- [x] `playlist/[id]/page.tsx` 통합 (3곡 이상일 때 추천 표시)

#### 20-5. 통계 확장 ✅
- [x] `StatsOverview.tsx` — 6개 요약 카드 (플레이리스트/저장곡/청취시간/아티스트/평균길이/반복률)

### Phase 21: Playwright E2E 스모크 테스트 ✅
- [x] `playwright.config.ts` 생성 (Chromium, dev 서버 자동 시작, `e2e/` 디렉토리)
- [x] `e2e/smoke.spec.ts` 작성 (14개 테스트)
  - [x] 빌드 검증 (`next build` 성공 확인)
  - [x] 비로그인 페이지 로딩 9개 라우트 (LandingScreen 렌더링 확인)
  - [x] `/stats` 라우트 로딩 확인
  - [x] DOM 구조 검증 (타이틀, lang, pageerror)
- [x] `package.json` 스크립트 추가 (`test:e2e`, `test:e2e:ui`, `test:e2e:headed`)
- [x] `.gitignore` 업데이트 (`/playwright-report/`, `/blob-report/`)
- [x] Playwright Chromium 브라우저 설치
- [x] 14/14 테스트 통과 확인

### Phase 22: 문서화 업데이트 ✅
- [x] `docs/spec.md` — For-You 4섹션, 모바일 UI, Moody 개인화, 플레이리스트 분석/추천, 통계 요약, Playwright 추가
- [x] `docs/tasks.md` — Phase 20~22 체크리스트 추가
- [x] `docs/plan.md` — Phase 20~22 계획 추가
- [x] `docs/findings.md` — Playwright 비로그인 패턴, 모바일/개인화 결정사항 추가
- [x] `docs/progress.md` — Phase 20~22 작업 내역 + 파일 목록 추가
- [x] `README.md` — 전체 기능, 테스트, 프로젝트 구조 최신화

### Phase 23: 가사 무드 분석 ✅
- [x] `src/app/api/lyrics-analyze/route.ts` — Gemini API 가사 분석 (무드/테마/감정 + Moody 코멘트)
- [x] `src/components/lyrics/LyricsAnalysis.tsx` — 분석 결과 카드 (무드 뱃지 + 테마 태그 + 코멘트)
- [x] `src/components/lyrics/LyricsPanel.tsx` — 하단에 LyricsAnalysis 컴포넌트 연동
- [x] docs 업데이트 (plan.md, findings.md, progress.md, spec.md)
- [x] `npm run build` 성공
- [x] `npm run test:e2e` 통과

### Phase 24: AI DJ 모드 ✅
- [x] `src/app/api/dj-next/route.ts` — DJ 추천 API
- [x] `src/components/button/DjMode.tsx` — DJ 토글 버튼
- [x] `src/lib/djMode.ts` — DJ 컨텍스트 추출 + 코멘트
- [x] `src/lib/playerContext.tsx` — djMode 상태 + 자동 트랙 추가 로직
- [x] `src/components/playbackControlPanel/PlaybackControl.tsx` — DJ 버튼 추가
- [x] `src/components/mobile/MobileExpandedPlayer.tsx` — DJ 토글 추가
- [x] `src/types/user.ts` — djMode 타입 추가
- [x] `src/app/api/user/preferences/route.ts` — djMode 저장/로드
- [x] docs 업데이트

### Phase 25: 음악 일기 ✅
- [x] `src/app/diary/page.tsx` — 캘린더 + 상세 패널
- [x] `src/app/api/diary/route.ts` — 월별 조회 + 메모 저장
- [x] `src/components/diary/CalendarGrid.tsx` — 월간 캘린더
- [x] `src/components/diary/DayDetail.tsx` — 날짜 상세
- [x] `src/types/diary.ts` — 타입 정의
- [x] `src/components/menu/NavigationMenu.tsx` — 링크 추가
- [x] `src/lib/moodyVoice.ts` — getDiaryGreeting() 추가
- [x] docs 업데이트

### Phase 26: 취향 블렌드 ✅
- [x] `src/app/api/blend/route.ts` — 블렌드 생성 API
- [x] `src/app/api/blend/[code]/route.ts` — 블렌드 참여/조회 API
- [x] `src/app/blend/page.tsx` — 생성/참여 UI
- [x] `src/app/blend/[code]/page.tsx` — 결과 페이지
- [x] `src/components/blend/BlendComparison.tsx` — 비교 시각화
- [x] `src/types/blend.ts` — 타입 정의
- [x] `src/lib/blendCompare.ts` — 비교 알고리즘
- [x] `src/components/menu/NavigationMenu.tsx` — 링크 추가
- [x] docs 업데이트

### Phase 27: PWA ✅
- [x] `public/manifest.json` — PWA 매니페스트
- [x] `public/icons/` — 앱 아이콘 (192x192, 512x512, maskable, apple-touch)
- [x] `public/sw.js` — Service Worker (오프라인 폴백)
- [x] `src/app/offline/page.tsx` — 오프라인 페이지
- [x] `src/components/common/ServiceWorkerRegister.tsx` — SW 등록 (프로덕션 only)
- [x] `src/app/layout.tsx` — manifest + appleWebApp + viewport themeColor
- [x] `.gitignore` — workbox 아티팩트 제외
- [x] docs 업데이트

### Phase 28: 디바이스 패널 강화 ✅
- [x] `src/components/button/DeviceConnect.tsx` — 볼륨 슬라이더 + 새로고침 + 활성 기기 강조 + UI 개선
- [x] `src/lib/moodyVoice.ts` — getDeviceComment() 추가
- [x] docs 업데이트

### Phase 29: UI 통일 + 네비게이션 리팩토링 + 일기 강화 ✅
- [x] Moody 인사 통일 — 전 페이지 `MoodyMessage size="lg"` (64px 아바타) 통일
  - [x] 홈: 수동 MoodyAvatar+텍스트 → MoodyMessage 교체
  - [x] 검색: 수동 MoodyAvatar+텍스트 → MoodyMessage 교체 + 최상단 배치
  - [x] 일기: MoodyMessage md → lg 변경
- [x] 크로스페이드 아이콘 정렬 — `flex items-center` + size 18→20 통일
- [x] 일기 페이지 아바타 중복 수정 — standalone MoodyAvatar 제거 (MoodyMessage 내부에 이미 포함)
- [x] 네비게이션 통일 (데스크탑 = 모바일)
  - [x] 분석 + 일기 → "Moody 노트" 탭으로 합침
  - [x] `MyPageTabs.tsx` — 취향 분석 / 음악 일기 탭 전환 컴포넌트
  - [x] `(moody-note)/layout.tsx` — 공유 레이아웃 (인사 + 탭 고정, 전환 시 레이아웃 점프 방지)
  - [x] `NavigationMenu.tsx` — "Moody 노트" (MdPerson) + /report,/diary 둘 다 active
  - [x] `MobileNav.tsx` — "노트" (MdPerson) + 동일 active 로직
  - [x] 블렌드 + 같이 듣기 메뉴에서 제거 (미서비스)
- [x] 일기 페이지 2컬럼 레이아웃 (캘린더 좌 + 상세 우, 반반)
  - [x] 모바일: 1컬럼 (위아래 스택)
  - [x] 데스크탑: 스크롤 없이 뷰포트 고정
  - [x] 오른쪽 패널 배경 항상 표시 + 미선택 시 안내 문구
- [x] 일기 무드 직접 선택 — 10가지 무드 버튼 (이모지 + 라벨, 토글)
  - [x] API: mood 필드 저장/조회, 캘린더 도트 연동
  - [x] `diaryMoods` 타입/상태 추가
- [x] textarea 영역 확장 — flex-1로 남은 공간 꽉 채움
- [x] "향수로운" → "그리운" 라벨 수정

### Phase 30: 게스트 모드 + 데이터 영속성 + 로딩 최적화 ✅

#### 30-1. 게스트 모드 (비로그인 접근) ✅
- [x] `AppGate.tsx` 클라이언트 컴포넌트 — 세션/게스트 플래그(localStorage) 기반 분기
- [x] `layout.tsx` — LandingScreen 조건 제거, AppGate 래퍼로 교체
- [x] `page.tsx` — 비로그인 시 홈 UI 표시 + 로그인 배너 + `requireAuth()` 가드
- [x] 비로그인 안내 화면 — for-you, report, diary 각각 Moody 캐릭터 + 기능 소개 카드 + 로그인 CTA

#### 30-2. 데이터 영속성 강화 ✅
- [x] 플레이리스트 핀 localStorage 백업 — `LibraryMenu.tsx` 마운트 시 즉시 복원 + 서버 동기화
- [x] 온보딩 완료 localStorage 저장 — `page.tsx`에서 서버 PUT 전 localStorage 즉시 저장
- [x] Preferences API 통합 캐시 — `prefetch.ts` 모듈 레벨 캐시 (30초 TTL, 3곳 동시 호출 → 1회)

#### 30-3. 프로덕션 로딩 최적화 ✅
- [x] Dynamic imports 7개 컴포넌트 (Player, RightSidePanel, FullscreenPlayer 등)
- [x] Preconnect/DNS-prefetch (i.scdn.co, api.spotify.com, sdk.scdn.co)
- [x] `next.config.mjs` — removeConsole (프로덕션), optimizePackageImports 추가
- [x] `playerContext.tsx` — fetchPreferences 공유 캐시 사용

#### 30-4. 문서화 ✅
- [x] `docs/spec.md` — 섹션 20~22 추가
- [x] `docs/tasks.md` — Phase 30 체크리스트
- [x] `docs/plan.md` — Phase 30 계획
- [x] `docs/findings.md` — Phase 30 기술 결정/발견
- [x] `docs/progress.md` — Phase 30 작업 내역 + 5-Question Reboot Check

### Phase 31: 사이드바 플레이리스트 버그 수정 🔄

#### 31-1. 플레이리스트 곡 수 0곡 표시 버그 수정 🔄
- [x] 원인 분석: Spotify `/me/playlists`가 `tracks` 필드 미반환 확인
- [x] 원인 분석: `?fields=tracks.total` → 빈 `{}` 반환 (Spotify fields 문법 오류)
- [x] 원인 분석: Turbopack 환경에서 `fs` import → try/catch 전체 삼킴 → 빈 응답 반환
- [x] `cache: "no-store"` 추가 — Next.js 프로덕션 fetch 캐싱 방지
- [x] fields 문법 수정 — `tracks.total` → `tracks(total)` (Spotify API 정식 문법)
- [x] 모든 플레이리스트 병렬 개별 조회 — 3개씩 배치 + 200ms 간격 (rate limit 방지)
- [ ] 프로덕션 배포 후 확인

#### 31-2. 타인 소유 플레이리스트 필터링
- [x] `mapPlaylists`에 `owner.id === userId` 필터 추가 — 내가 만든 플레이리스트만 표시

#### 31-3. 클라이언트 캐시 무효화
- [x] sessionStorage 캐시 키 버전 업 — `spotify_playlists_v2` → `spotify_playlists_v3`

### Phase 32: 모바일 UX 개선 + PWA 수정 + MOODY DJ ✅

#### 32-1. PWA 확대 방지 ✅
- [x] `layout.tsx` viewport에 `maximumScale: 1`, `userScalable: false` 추가

#### 32-2. MiniPlayer ↔ MobileNav 간격 + 프로그레스바 ✅
- [x] MiniPlayer `bottom-14` → `bottom-[62px]` (6px 간격)
- [x] 프로그레스바를 MiniPlayer 하단 외부로 이동 (border-radius 클리핑 방지)
- [x] MainContainer 하단 패딩 조정 (`pb-[130px]`/`pb-[68px]`)

#### 32-3. 모바일 확장 플레이어 터치 충돌 수정 ✅
- [x] 프로그레스바 래퍼에 `onTouchStart/Move/End stopPropagation` 추가

#### 32-4. MOODY DJ 리네이밍 ✅
- [x] `DjMode.tsx` title "AI DJ" → "MOODY DJ"
- [x] `MobileExpandedPlayer.tsx` "AI DJ ON/OFF" → "MOODY DJ ON/OFF"
- [x] `djMode.ts` 코멘트 텍스트 "MOODY DJ" 통일

#### 32-5. 모바일 스크롤바 감추기 ✅
- [x] `globals.css` `@media (max-width: 767px)` 스크롤바 숨김

#### 32-6. 재생 버튼 안정성 개선 ✅
- [x] `togglePlay` SDK fallback → REST API `/me/player/play|pause`
- [x] SDK `player_state_changed` null → 자동 재연결
- [x] audio-features sessionStorage 캐시 추가
- [x] preferences 저장 디바운스 1초 → 2초

#### 32-7. 하단 탭바 플로팅 글라스 ✅
- [x] MobileNav `bottom-0` → `bottom-1.5 left-1.5 right-1.5` 플로팅
- [x] inline glass → `glass-panel` 클래스 적용 (border-radius 20px)

#### 32-8. 모바일 상단바 뒤로가기 ✅
- [x] Header 뒤로가기 `hidden sm:flex` → 항상 표시 (`flex`)

#### 32-9. 모바일 확장 플레이어 볼륨 조절 ✅
- [x] 볼륨 슬라이더 + 음소거 토글 추가 (MdVolumeUp/MdVolumeOff)

#### 32-10. Rate limit 최적화 ✅
- [x] audio-features sessionStorage 캐시 (반복 호출 방지)
- [x] preferences 디바운스 2초로 증가

### Phase 33: 음악일기 제거 + 이모지→아이콘 + 3대 기능 추가 ✅

#### 33-1. 음악일기 제거 ✅
- [x] diary 페이지, API, 컴포넌트, 타입 삭제
- [x] moody-note 레이아웃 단순화 (MyPageTabs 제거)
- [x] MobileNav, NavigationMenu diary active 체크 제거
- [x] moodyVoice getDiaryGreeting 제거
- [x] MongoDB diary_notes 컬렉션 드롭

#### 33-2. 이모지 → 아이콘 교체 ✅
- [x] 비로그인 화면 이모지 → react-icons/md 아이콘 (for-you, report)
- [x] ♪ 텍스트 → MdMusicNote 아이콘 (12개 파일)

#### 33-3. 플레이리스트 무드 분석 ✅
- [x] `/api/playlist-mood` POST API 생성
- [x] PlaylistAnalysis 무드 분포 섹션 추가

#### 33-4. 스마트 이어듣기 ✅
- [x] playerContext에 smartContinuePrompt + appendToQueueAndPlay 추가
- [x] SmartContinueToast 컴포넌트 생성
- [x] layout.tsx에 SmartContinueToast 렌더

#### 33-5. 무드 플로우 큐 ✅
- [x] `/api/mood-flow` GET API 생성 (3-phase interpolation)
- [x] 홈 페이지 flow 모드 추가 (프리셋 + 무드 선택)

#### 33-6. Moody 주간 리캡 ✅
- [x] `/api/weekly-recap` GET API 생성
- [x] WeeklyRecap 카드 컴포넌트 생성
- [x] 홈 페이지에 WeeklyRecap 삽입

#### 33-7. moodyVoice 확장 ✅
- [x] getMoodFlowComment, getMoodFlowReadyComment 추가
- [x] getSmartContinueMessage 추가 (4개 랜덤 멘트)
- [x] getWeeklyRecapComment 추가

### Phase 34: 보안 설정 ✅
- [x] `next.config.mjs` — security headers 추가 (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Permissions-Policy, CSP)
- [x] `public/robots.txt` — API 경로 크롤링 차단

### Phase 35: 통합 클라이언트 캐시 ✅
- [x] `src/lib/clientCache.ts` — 중앙 sessionStorage 캐시 유틸 (버전 관리, 자동 무효화)
- [x] LibraryMenu, MobileLibrary 등 기존 분산 캐시 → `readCache`/`writeCache` 통합

### Phase 36: 429/403 쿨다운 강화 ✅
- [x] `src/lib/cooldown.ts` — 클라이언트 쿨다운 공유 모듈 (모듈 레벨 상태)
- [x] `src/lib/spotify.ts` — 403 경로 블록 (5분), 429 재시도 2→1회 축소, 3초 대기 상한
- [x] `src/app/api/playlists/route.ts` — spotifyFetch 큐 분리 → 직접 fetchOnce, Retry-After 기반 캐시 TTL
- [x] LibraryMenu 429 감지 시 `setClientCooldown()` 호출

### Phase 37: 마지막 재생곡 기억 ✅
- [x] `src/lib/lastPlayed.ts` — localStorage 기반 저장/복원 (트랙 + 큐 최대 20곡)
- [x] `src/lib/playerContext.tsx` — 트랙 변경 시 디바운스 저장, 마운트 시 복원 (자동재생 안 함)

### Phase 38: 하단바 5→4개 ✅
- [x] `src/components/mobile/MobileNav.tsx` — 검색 탭 제거 (홈/Pick/노트 + 보관함 = 4개)

### Phase 39: 플레이리스트 기반 추천 강화 ✅
- [x] `src/lib/forYouBase.ts` — 코어 데이터 수집 함수 (플레이리스트 프로필 포함)
- [x] `src/lib/playlistFallback.ts` — 플레이리스트 기반 아티스트/장르 폴백 (30분 캐시)
- [x] `src/app/api/for-you/core/route.ts` — 코어 데이터 엔드포인트 분리
- [x] `src/app/api/for-you/sections/route.ts` — 섹션별 추천 (계절/무드)
- [x] `src/app/api/for-you/artists/route.ts` — 아티스트 기반 추천
- [x] `src/lib/djMode.ts` — 플레이리스트 아티스트 seed 추가
- [x] `src/types/forYou.ts` — playlistProfile 타입 추가

### Phase 40: 청취 통계 안내 ✅
- [x] `src/app/(moody-note)/report/page.tsx` — "Spotify 최근 데이터 기반 분석 · 앱 내 별도 누적 없음" 안내 문구 추가

### Phase 34-40 플레이리스트 로딩 버그 수정 ✅
- [x] `src/app/api/playlists/route.ts` — spotifyFetch 큐 → 독립 fetchOnce 전환 (for-you 큐 블로킹 해소)
- [x] `src/components/menu/LibraryMenu.tsx` — localStorage 영구 캐시 (`moodify_playlists`) 추가, API 실패 시 기존 데이터 유지
- [x] `src/lib/spotify.ts` — 429 재시도 2회→1회 축소 (rate limit 악화 방지)
- [x] Spotify tracks→items 필드명 변경 대응 (`item.tracks ?? item.items`)

### Phase 41: PWA 스플래시 스크린 ✅
- [x] `scripts/generate-splash.mjs` — sharp 기반 스플래시 이미지 생성 스크립트
- [x] `src/lib/splashScreens.ts` — 디바이스별 media query + 이미지 URL 메타데이터
- [x] `src/app/layout.tsx` — `appleWebApp.startupImage` 추가
- [x] `package.json` — `generate:splash` npm 스크립트 추가
- [x] `public/splash/` — 36개 스플래시 이미지 생성 (18 디바이스 x light/dark)
  - iPhone SE ~ 16 Pro Max (12기종)
  - iPad 9.7" ~ Pro 12.9" (6기종)
  - `prefers-color-scheme` media query로 라이트/다크 자동 전환

### Phase 42: Like 버튼 수정 + 카피라이트 ✅
- [x] Like 버튼 Spotify API 호출 수정 — PUT/DELETE `ids` query param → JSON body 전환
- [x] 왼쪽 패널 플레이리스트 하단 `© zei` 카피라이트 추가

### Phase 43.1: 카피라이트 위치 이동 ✅
- [x] 사이드바(`LibraryMenu.tsx`)에서 `© zei` 카피라이트 제거
- [x] 메인 레이아웃(`layout.tsx`) 하단 여백에 `© 2026 zei. All rights reserved.` 고정 배치

### Phase 43: WeeklyRecap 홈 → 무디 노트 이동 ✅
- [x] `WeeklyRecap.tsx` 컴포넌트 `components/home/` → `components/report/`로 이동
- [x] 홈 페이지(`page.tsx`)에서 WeeklyRecap import + 렌더링 제거
- [x] 무디 노트(`report/page.tsx`)에서 WeeklyRecap import + TasteOverview 위 최상단 배치
- [x] 빌드 성공 확인

### Phase 44: 13가지 이슈 일괄 수정 ✅

#### Batch 1: 핵심 버그 & UX ✅
- [x] Like 버튼 수정 — spotifyFetch → 직접 fetch, optimistic update, 토스트
- [x] 재생 불가 트랙 필터링 — `extractTrack`에서 `is_playable === false` 제외
- [x] 온보딩 반복 + 닉네임 미반영 — `nickname-updated` 커스텀 이벤트 발행/리슨
- [x] 플레이리스트 추천 개선 — 이름+아티스트 기반 중복 제거, 새로고침 버튼 추가

#### Batch 2: 추천 로직 개선 ✅
- [x] 중복 곡 추천 방지 — `normalizeTrackName` + `trackDedupeKey` 중복 제거
- [x] 추천 로직 개선 — Spotify Audio Features API 기반 유사도 스코어링
- [x] "다른 곡 추천 받기" 수정 — `refresh` 파라미터로 캐시 바이패스
- [x] 아티스트 추천 X 버튼 — 블랙리스트 API 연동, optimistic UI

#### Batch 3: UI/UX 개선 ✅
- [x] 무디픽 캐러셀 — 재사용 `Carousel.tsx` 컴포넌트, 8개 추천 섹션 적용
- [x] 페이지 로딩 최적화 — 딜레이 2000→500ms, 장르 검색 병렬화
- [x] 리스닝 패턴 MongoDB 축적 — `listening_history` 컬렉션, 최대 500개 누적
- [x] 아티스트 디스코그래피 싱글/EP — `limit=50`, 필터 탭 (전체/앨범/싱글/컴필)
- [x] 빌드 성공 확인

### Phase 45: 캐러셀 UX 개선 + 재생목록 번호 색상 ✅
- [x] Carousel 컴포넌트 마우스 드래그 스크롤 추가
- [x] Carousel 데스크톱 좌우 화살표 버튼 추가 (캐러셀 바깥 양옆, 세로 길쭉형)
- [x] Carousel 버튼 항상 표시 + 라이트/다크 모드 테마 변수 대응
- [x] GenreRecommendations 인라인 스크롤 → Carousel 컴포넌트 교체
- [x] NowPlayingQueue 현재 재생 트랙 번호 text-accent → text-pink 통일

### Phase 46: 로그아웃 시 게스트 모드 초기화 ✅
- [x] UserMenu 로그아웃 시 `moodify_guest` localStorage 제거 — 다음 방문 시 랜딩 화면 표시

### Phase 47: 토스트 메시지 테마 대응 ✅
- [x] Toast 컴포넌트 `bg-black/85` → `glass-panel` 적용 — 라이트/다크모드 자동 대응

### Phase 48: 페이지 로딩 성능 전면 개선 ✅
- [x] AppGate 동기 초기화 — `checked` state + `useEffect` 제거, `useState` 초기값에서 localStorage 동기 읽기
- [x] Progress 폴링 rAF 기반 전환 — `setInterval(200ms)` + `getCurrentState()` → `requestAnimationFrame` 로컬 카운터
- [x] 앨범 색상 캐시 — `useAlbumColor.ts`에 모듈 레벨 `Map` 캐시 추가 (최대 50개 LRU)
- [x] 상세 페이지 스켈레톤 UI — `Skeleton.tsx` 공통 컴포넌트 + Album/Artist/Playlist 스켈레톤 적용
- [x] 홈페이지 셀렉터 dynamic import — 7개 셀렉터를 `next/dynamic`으로 코드 스플리팅
- [x] 테마 FOUC 수정 — `layout.tsx` blocking `<script>` + `themeContext.tsx` DOM 동기 초기화
- [x] spotifyFetch 큐 완화 — 직렬 큐 → 세마포어 기반 동시성 3개, 간격 100ms → 50ms
- [x] Spotify SDK preconnect — `dns-prefetch` → `preconnect` 업그레이드
- [x] 빌드 성공 확인

### Phase 49: Spotify API 호출 수 감축 ✅
- [x] Report 페이지 중복 호출 제거 — `/api/recently-played`, `/api/stats/top-tracks`, `/api/stats/top-artists` 초기 로드 제거, report 응답에서 recentTracks 추출
- [x] Report route 확장 — `recentTracksForClient` 배열을 응답에 포함
- [x] For-You Sections 검색 축소 — 장르 3→2개, 아티스트 폴백 5→3명
- [x] For-You Artists 검색 축소 — 아티스트 seed 2→1, 트랙 3→2, 앨범 3→2, 앨범 트랙 3→2
- [x] Recommendations 검색 라운드 축소 — 1차 아티스트 3→2명, 2차 장르 3→2/아티스트 2→1
- [x] 세마포어 동시성 조정 — MAX_CONCURRENT 3→2, GAP 50→100ms (rate limit 회피)
- [x] Home prefetch 캐시 스킵 — sessionStorage에 `fy_core` 캐시 있으면 prefetch 스킵
- [x] 빌드 성공 확인
- [x] Playwright 검증 — 코드 검증 12개 + 스모크 5개 = 17/17 통과 (`e2e/api-reduction.spec.ts`)
- [x] 기존 E2E 스모크 테스트 14/14 통과 (`e2e/smoke.spec.ts`)

### Phase 50: 카피라이트 버전 표시 + 자동 버전 관리 ✅
- [x] `src/lib/version.ts` — `APP_VERSION` 상수 생성
- [x] `scripts/version-updater.js` — standard-version용 커스텀 updater
- [x] `.versionrc` — `bumpFiles`에 `version.ts` 추가
- [x] `src/app/layout.tsx` — footer에 `v{APP_VERSION}` 표시
- [x] `CLAUDE.md` — 버전 관리 규칙 섹션 추가
- [x] 빌드 성공 확인

### Phase 51: 보안 취약점 패치 ✅
- [x] minimatch ReDoS 취약점 패치 (`npm audit fix`)
  - minimatch 3.1.2 → 3.1.4
  - minimatch 9.0.5 → 9.0.7
  - minimatch 10.2.0 → 10.2.3
- [x] `npm audit` 0 vulnerabilities 확인

### Phase 52: 모바일 앱 Bearer 토큰 인증 지원 ✅
- [x] `src/lib/getAuthToken.ts` 생성 — 세션 쿠키 OR Bearer 토큰 인증 헬퍼
- [x] 36개 API 라우트 마이그레이션 — `getServerSession(authOptions)` → `getAuthToken()`
  - for-you (core, sections, artists)
  - albums, artists, audio-features, auto-recommend, blend, dj-next
  - genre-recommendations, lyrics-analyze, mood-flow, mood-history
  - moody-analyze, moody-remember, playlist-mood
  - playlists (CRUD + tracks + edit), recently-played, recently-played-recommendations
  - recommendations, report, rooms, search, stats, top-genres
  - user (preferences, blacklist), weekly-recap
- [x] 웹 기존 동작 유지 (세션 쿠키 우선 확인)

### Phase 53: Spotify API 2026.02 마이그레이션 + 플레이리스트 CRUD 수정 ✅

#### 53-1. Spotify API 엔드포인트 마이그레이션 ✅
- [x] 플레이리스트 생성: `POST /users/{id}/playlists` → `POST /me/playlists`
- [x] 트랙 추가: `POST /playlists/{id}/tracks` → `POST /playlists/{id}/items`
- [x] 트랙 삭제: `DELETE /playlists/{id}/tracks` → `DELETE /playlists/{id}/items`
- [x] playlistFallback: `/tracks` → `/items`

#### 53-2. 플레이리스트 생성 후 사이드바 동기화 수정 ✅
- [x] `onCreated`에서 `saveLocalPlaylists` + `writeCache` 호출 추가
- [x] `playlists/create` API에서 서버 캐시 `invalidateCache` 호출

#### 53-3. 플레이리스트 삭제(unfollow) 기능 추가 ✅
- [x] `DELETE /api/playlists/[id]/unfollow` API 라우트 생성
- [x] `PlaylistActionBar`에 삭제 버튼 추가 (상세 페이지)
- [x] `playlist/[id]/page.tsx`에서 삭제 핸들러 + 홈 이동
- [x] `playlist-deleted` 커스텀 이벤트로 `LibraryMenu` 사이드바 즉시 동기화

#### 53-4. Rate limit 대응 ✅
- [x] `playlists/create` — `spotifyFetch` → 직접 `fetch` + 429 재시도 (최대 30초 대기)
- [x] `playlists/[id]/unfollow` — 직접 `fetch` + 429 재시도 (최대 30초 대기)
- [x] `CreatePlaylistModal` — 에러 상태 + 실패 시 에러 메시지 UI 추가

### Phase 54: UI/UX 개선 + 성능 최적화 ✅

#### 54-1. 로그인 버튼 드롭다운 + About 페이지 ✅
- [x] `SignIn.tsx` — 비로그인 시 BiUser 아이콘 + 드롭다운 (로그인, About)
- [x] `src/app/about/page.tsx` — 프로젝트 소개 + 기능 17개 + 기술 스택 + 데이터 소스
- [x] `AppGate.tsx` — `/about` 경로 PUBLIC_PATHS로 비로그인 접근 허용

#### 54-2. 페이지 로딩 성능 최적화 ✅
- [x] `clientCache.ts` — `readCache`에 `maxAgeMs` TTL 파라미터 추가
- [x] `artist/[id]/page.tsx` — SWR 적용 (캐시 즉시 표시 + 백그라운드 갱신)
- [x] `album/[id]/page.tsx` — SWR 적용 (동일 패턴)
- [x] `page.tsx` — For-You 프리페치 확장 (core + sections + artists, 30분 TTL)

#### 54-3. Progress 무한 업데이트 루프 수정 ✅
- [x] `playerContext.tsx` — progress를 ref 기반 추적, state는 250ms마다 동기화
- [x] 트랙 종료 감지를 rAF tick 내 ref 기반으로 이동 (progress state 의존 제거)
- [x] `prev` 함수 progressRef 참조로 변경

#### 54-4. 초기 페이지 로딩 개선 ✅
- [x] `AppGate.tsx` — session/guestMode 체크를 loading보다 먼저 실행
- [x] 5개 페이지 중복 로딩 스피너 제거 (page, for-you, report, listen-together, blend)

#### 54-5. 무디 노트 레이아웃 리디자인 ✅
- [x] `MoodHistory` for-you → report 이동
- [x] report 페이지 5개 논리 섹션 그룹핑 (이번 주 / 나의 취향 / 리스닝 패턴 / 뱃지 / Top 리스트)
- [x] `MoodHistory` 풀 모드 2열 레이아웃 (감정 타임라인 | 지난주 비교)

### Phase 55: UI 소소한 개선 ✅

- [x] Report 페이지 하단 "Spotify 최근 데이터 기반 분석" 텍스트 제거
- [x] UserMenu 닉네임 저장 버튼 색상 `text-accent`(흰색) → `text-pink`(로즈) 변경
- [x] About 페이지 음표 아이콘(`MdMusicNote`) → `MoodyAvatar` 캐릭터로 교체
- [x] UserMenu 드롭다운에 "About" 메뉴 항목 추가 (로그인 상태에서도 About 접근 가능)
- [x] UserMenu 버튼에서 닉네임/삼각형 제거 — 사람 아이콘만 표시
- [x] About 페이지 하단 "Powered by Spotify & Google Gemini" 텍스트 제거

### Phase 56: 아이콘 Lucide 통일 + 재생버튼 스타일 개선 ✅

#### 56-1. 플레이어 아이콘 Lucide 통일 ✅
- [x] 15개 플레이어 버튼 컴포넌트 아이콘을 react-icons/lu (Lucide)로 통일
- [x] 혼용 라이브러리 제거 (md, ai, tb, bs, hi, bi, ri, io)
- [x] 미정의 CSS 클래스 수정 (`svgIcon`, `svgStrokeIcon` → Tailwind 직접 지정)
- [x] 활성 색상 통일 (inactive: `text-white opacity-70`, active: `text-pink`)

#### 56-2. 재생 버튼 스타일 개선 ✅
- [x] 4개 플레이어 위치에 핑크 원형 배경 + 흰색 채움 아이콘 적용
  - PlayPause.tsx, MiniPlayer.tsx, MobileExpandedPlayer.tsx, FullscreenPlayer.tsx
- [x] `fill="white"` + `stroke="white"` 로 세모/일시정지 아이콘 완전 흰색 처리

#### 56-3. 메뉴/네비게이션 아이콘 Lucide 통일 ✅
- [x] NavigationMenu.tsx — MdHomeFilled→LuHouse, MdSearch→LuSearch, MdAutoAwesome→LuSparkles, MdPerson→LuUser
- [x] MobileNav.tsx — 동일 + MdQueueMusic→LuListMusic
- [x] UserMenu.tsx — BiUser→LuUser, MdEdit→LuPencil, MdCheck→LuCheck, MdClose→LuX, MdInfoOutline→LuInfo, RxExternalLink→LuExternalLink
- [x] LibraryMenu.tsx — TbLayoutSidebarLeftCollapse/Expand→LuPanelLeftClose/Open, IoAdd→LuPlus

#### 56-4. 패키지 정리 ✅
- [x] 미사용 LineIcons 패키지 제거 (`@lineiconshq/react-lineicons`, `@lineiconshq/free-icons`)

### Phase 57: 보안 취약점 패치 ✅
- [x] flatted 3.3.3 → 3.4.0 (GHSA-25h7-pfq9-p65f, DoS via stack overflow)
- [x] next 16.1.6 → 16.2.0 (CSRF bypass, disk cache, DoS, HTTP smuggling 등 5건)
- [x] npm audit 0 vulnerabilities 확인
- [x] 빌드 성공 확인

### Phase 58: CSP frame-ancestors 로컬 개발 지원 ✅
- [x] `next.config.mjs` — frame-ancestors에 `http://localhost:3000` 추가 (vouxx_resume 크로스 레포 연동)

### Phase 59: React #418 Hydration Mismatch 재수정 ✅
- [x] `AppGate.tsx` — `useState` 초기값에서 `typeof window` 분기 제거, `useEffect`로 localStorage 읽기
- [x] `api-reduction.spec.ts` — hydration/React 에러 무시 필터 제거 (테스트에서 hydration 에러도 검출)
- [x] Playwright e2e 전체 12개 테스트 통과 확인

### Phase 60: handlebars 보안 취약점 패치 ✅
- [x] GHSA-3mfm-83xf-c92r (CVE-2026-33938) — handlebars @partial-block JS 주입 취약점
- [x] package.json overrides로 handlebars >=4.7.9 강제 적용
- [x] npm ls handlebars → 4.7.9 확인

### Phase 61: 전체 의존성 최신화 + 취약점 25건 패치 ✅
- [x] 직접 의존성 16개 최신 버전으로 업데이트 (next 16.5.0, next-auth 4.24.15, react 19.3.1, mongodb 7.9.1 등)
- [x] `npm audit fix`로 전이 의존성 패치 (lodash, nanoid, minimatch, sharp, source-map-js, uuid, zod 등)
- [x] npm audit 25건(critical 4 / high 8 / moderate 12 / low 1) → 0 vulnerabilities 확인
- [x] `tsc --noEmit` + `next build` 성공 확인
- [ ] 보류: typescript 7.x (typescript-eslint peer `<6.1.0`), @types/node 26.x (런타임은 Node 24 — Phase 68에서 확인)
- [x] `npm run lint` 복구 — `.eslintrc.json` → `eslint.config.mjs` (flat config), 스크립트 `next lint` → `eslint .`
- [x] lint 실제 오류 3건 수정 (for-you 조건부 훅 호출 2건, listen-together `<a>` → `<Link>`)
- [ ] 후속: React Compiler 계열 규칙 경고 44건 정리 (set-state-in-effect 33, immutability 5, preserve-manual-memoization 5, refs 1) — 현재 warn

### Phase 62: 전수조사 후속 조치 (보안·재생 버그·설정·문서) ✅
- [x] 보안: `playlists/[id]` `after` 파라미터 호스트/경로 검증 (토큰 유출·SSRF 차단), Spotify ID 형식 검증, 유저별 캐시 키(spotifyId)
- [x] 보안: Bearer fallback 보강(id 필수, 타임아웃, 해시 키 캐시), Gemini 라우트 유저별 호출 제한 + 입력 길이 제한, weather/lyrics 입력 검증 + IP 호출 제한
- [x] 인증: 토큰 갱신 로직 정비(`expires_in` 사용, 실패 시 `session.error`), `SessionGuard` 재로그인 유도, `refetchInterval` 50분, 미사용 scope(`user-library-*`) 제거
- [x] DB: mood-history / preferences / blacklist 입력 검증, `ensureIndexes()` 추가, rooms/blend 코드 생성·참여 원자적 처리
- [x] 재생: 종료 감지를 타이머 기반으로 변경(백그라운드 탭), 연쇄 스킵·마지막 곡 재재생·stale 설정·복원 곡 재생·현재 곡 삭제 수정, 재생 오류 토스트
- [x] 클라이언트: 퀴즈 추천 반영, 같이 듣기 호스트 동기화, PiP innerHTML 제거, 가사 캐시/취소, 로그아웃 시 저장소 정리, 로딩/에러 상태 보강, `error.tsx`/`not-found.tsx` 추가
- [x] 접근성: 확대 차단 제거, 아이콘 버튼 aria-label, 키보드 조작 지원
- [x] PWA: 정적 `public/offline.html` 폴백 + SW 캐시 버전 관리
- [x] 설정/CI: CSP localhost는 개발 전용, `X-XSS-Protection` 제거, `.github/workflows/ci.yml` + Dependabot, `.env.example`, `typecheck` 스크립트, `autoprefixer` 제거, `sharp` devDependency 명시
- [x] 정리: 미사용 컴포넌트 11개·`/signin` 스텁·미사용 에셋 삭제, 문서 불일치 수정(README, spec, plan, CLAUDE.md)
- [x] 검증: `tsc --noEmit`, `npm run lint`(0 errors / 21 warnings), `npm run build`, `npm audit` 0건, 프로덕션 빌드 기동 후 주요 경로 응답 확인
- [x] 재생 로직 시뮬레이션 검증 (가짜 SDK, 15/15 통과): 연속 재생 / rAF 없는 상태 곡 넘김 / 한 곡 반복 / 큐 마지막 곡 / 토큰 갱신 후 재생
- [x] 실제 Spotify 계정으로 프로덕션 재생 확인: 복원 곡 재생, 곡 종료 시 한 곡씩 넘김(연쇄 스킵 없음), rAF 정지 상태 곡 넘김, 재생 중 켠 한 곡 반복, 마지막 곡에서 정지, 마지막 곡에서 다음 무동작
- [ ] 미확인: 실제로 숨겨진 탭(브라우저 타이머 스로틀), 1시간 경과 후 토큰 갱신 시 재생 유지
- [ ] e2e 브라우저 테스트 재실행 (`npx playwright install chromium` 필요 — Playwright 1.65.2용 브라우저 미설치)
- [ ] 보류(결정 필요): Git 히스토리의 Spotify secret 재발급, Bearer fallback 설계 변경(타 앱 토큰 구분 불가), CSP `script-src`, `mood_history`/`listening_history` 보관 기한, 같이 듣기 참여자 재생, `/blend`·`/listen-together` 진입 링크, maskable 아이콘 에셋

### Phase 63: MongoDB 연결 불가 대응 (온보딩 반복·500 에러) ✅
- [x] 원인 확인: 프로덕션 런타임 로그 — DB를 쓰는 모든 API가 `querySrv ENOTFOUND` (MONGODB_URI의 Atlas 클러스터 호스트가 DNS에 없음, NXDOMAIN)
- [x] 조회 실패 시 온보딩을 띄우지 않음 (`page.tsx`) — 실패를 "온보딩 미완료"로 오인하던 문제
- [x] preferences 조회 실패 후 15초간 재요청 차단 (`prefetch.ts`) — 호출부 3곳의 재시도 폭주 방지
- [x] DB 연결 실패가 `unhandledRejection`으로 번지지 않게 처리 (`mongodb.ts`)
- [x] DB 복구 대신 Supabase Postgres로 전환하기로 결정 → Phase 64

### Phase 64: MongoDB → Supabase PostgreSQL 전환 ✅
- [x] 스키마 SQL 작성: `supabase/migrations/0001_moodify_schema.sql` (`moodify` 스키마, 테이블 5개, RLS 활성화)
- [x] DB 모듈: `src/lib/db/client.ts`(연결) + `preferences`/`moodHistory`/`listeningHistory`/`rooms`/`blends`
- [x] API 라우트 12개 전환 (user/preferences, user/blacklist, mood-history, moody-remember, weekly-recap, for-you/core, for-you/artists, rooms 3개, blend 2개)
- [x] `mongodb` 패키지 제거, `postgres` 추가, `src/lib/mongodb.ts`·`mongoIndexes.ts` 삭제
- [x] 검증: 로컬 Postgres(PGlite)에서 DB 모듈 22개 검사 통과, `typecheck`, `lint`(0 errors / 21 warnings), `build`, `npm audit` 0건
- [x] (사용자) Supabase SQL Editor에서 스키마 SQL 실행
- [x] (사용자) Vercel 환경 변수 `DATABASE_URL` 추가(Transaction pooler) → 재배포
- [x] 배포 후 프로덕션 확인: DB를 쓰는 GET 5종 모두 200, preferences PUT 200 후 행 생성 확인, 새 배포에서 error 로그 0건
- [ ] 미확인: 온보딩 완료 → 로그아웃 → 재로그인 시 질문이 다시 안 나오는지 (화면 조작 필요)
- 기존 MongoDB 데이터는 클러스터에 접근할 수 없어 이전하지 않음

### Phase 65: 페이지 전환 지연 개선 ✅
- [x] 원인 확인: 응답 헤더 `icn1::iad1` — 함수가 미국 동부(Vercel 기본)에서 실행, 사용자·DB는 서울. 함수 경유 약 220ms, DB 쿼리당 약 360ms 추가
- [x] `vercel.json`에 `regions: ["icn1"]` 지정
- [x] preferences 중복 호출 제거: `UserMenu`, `useMoodyNickname`이 공유 캐시(`fetchPreferences`) 사용, 저장 성공 시 캐시 무효화
- [x] 상세 페이지 링크(`/playlist|artist|album/[id]`) 22곳 `prefetch={false}` — 화면당 프리페치 요청 약 20건 제거
- [x] `src/app/loading.tsx` 추가 (전환 중 공통 스켈레톤)
- [x] 검증: `typecheck`, `lint`(0 errors / 21 warnings), `build`
- [x] 배포 후 프로덕션 재측정: `x-vercel-id` `icn1::icn1`, 페이지 전환 약 220ms → 50~120ms, DB API 580~950ms → 30~85ms, preferences 호출 3회 → 1회
- [ ] 후속(미조치): 배포 직후·새 인스턴스에서는 서버 메모리 캐시가 비어 Spotify 호출이 많은 API가 느림 (`for-you/core` 첫 호출 2.8초, 동시 호출 시 14.7초 관측)

### Phase 66: 추천 API 캐시를 DB에도 저장 🔄
- [x] `supabase/migrations/0002_api_cache.sql` — `moodify.api_cache` 테이블 (RLS 활성화)
- [x] `src/lib/db/apiCache.ts` + `src/lib/cache.ts`의 `getSharedCache`/`setSharedCache` (메모리 → DB 순 조회, DB 실패 시 5분간 메모리 캐시만 사용)
- [x] 적용: `for-you/core`·`artists`·`sections`, `report`, `forYouBase`(base, top tracks), `playlistFallback`
- [x] 검증: PGlite에서 DB 캐시 모듈 검사(테이블 없음 → 예외, 저장/덮어쓰기/조회, 만료/정리), `typecheck`, `lint`(0 errors / 21 warnings), `build`
- [x] (사용자) Supabase SQL Editor에서 `0002_api_cache.sql` 실행 (2026-12-18) — 추천 API 캐시 6건 저장 확인
- [ ] 배포 후 새 인스턴스에서 추천 API 첫 응답 시간 확인

### Phase 67: 아티스트 페이지 앨범 누락 수정 + 플레이리스트에 추가 🔄
- [x] 원인 확인: Spotify가 아티스트 앨범 목록·검색의 `limit`을 10으로 제한 — `limit=50` 요청이 400 `Invalid limit`으로 실패해 앨범이 항상 0개. `top-tracks`는 403, 아티스트 객체의 `genres`/`followers`/`popularity`는 응답에서 빠짐
- [x] `api/artists/[id]`: 앨범을 10개씩 페이지로 가져오기(최대 100개), 일부 페이지 실패 시 캐시 안 함, `top-tracks` 403 이후 재호출 생략, 검색 폴백에서 다른 아티스트 곡 제외
- [x] 아티스트 페이지 인기 곡 5 → 최대 10곡 표시
- [x] `AddToPlaylistButton` 추가 — 내가 만든 플레이리스트 목록에서 골라 곡 추가 (검색 결과, 추천 목록, 아티스트 인기 곡, 앨범 곡 목록)
- [x] 곡 추가/삭제 시 플레이리스트 서버 캐시 무효화
- [x] Spotify가 뺀 아티스트 정보 보충 (키 없는 공개 API): 장르는 MusicBrainz 태그, 비슷한 아티스트는 Deezer(`src/lib/artistExtras.ts`) — 이름이 정확히 일치할 때만, 실패 시 빈 값
- [x] 곡이 10개 미만이면 최신 발매작 수록곡으로 채움, 섹션 제목 "인기" → "곡"
- [x] 아티스트 API 결과를 공유 캐시(메모리+DB)에 6시간 보관
- [x] 검증: `typecheck`, `lint`(0 errors / 21 warnings), `build`
- [x] 배포 후 프로덕션 확인(IU): 앨범 44개·비슷한 아티스트 8명·이미지 표시, 곡 추가 메뉴 열림/위로 뒤집힘/실제 추가(테스트 플레이리스트 `Moodify 테스트`에 2곡)/토스트
- [x] 확인 중 발견한 문제 수정
  - [x] 곡이 6개만 나옴 (최신 발매작 2개가 모두 싱글) → 정규 앨범 우선으로 최대 5개 발매작까지 조회
  - [x] 첫 방문 때 장르가 비어 보임 (MusicBrainz 실패 결과가 6시간 캐시됨) → 보충 정보가 빠진 결과는 10분만 캐시
  - [x] 방금 만든 플레이리스트가 새로고침하면 사라짐 / 곡 수가 옛 값 (인스턴스별 메모리 캐시) → 변경 시각 쿠키(`src/lib/playlistDirty.ts`)로 그 이전 캐시 무시
  - [x] 곡 추가 후 사이드바 곡 수가 그대로 → `playlist-tracks-changed` 이벤트로 즉시 반영
  - [x] 메뉴 첫 열기 때 "불러오는 중"이 2초 이상 → 사이드바가 저장해 둔 목록을 먼저 표시
  - [x] 모바일(390px) 아티스트·앨범 곡 행의 제목 칸이 102px → 모바일에서 재생 시간 숨김(194px)
- [x] 모바일(390px) 확인: 로컬 서버 + 가짜 세션/API로 검색·아티스트 화면의 버튼 위치, 메뉴 열림·뒤집힘, 추가 요청, 토스트 (프로덕션 창은 크기 조절 불가라 로컬에서 확인)
- [x] 수정분(PR #11) 배포 후 프로덕션 재확인: 아티스트 곡 10개 ✅, 첫 방문 장르 표시 ✅, 추가 메뉴 즉시 표시 ✅, 추가 직후 사이드바 2곡 → 3곡 ✅, 상세에 3곡 ✅
- [x] 재확인에서 추가 발견: 새로고침하면 사이드바 곡 수가 다시 2곡 — Spotify 목록 API(`/me/playlists`)의 곡 수가 추가 후 1분 넘게 옛 값 → 최근 곡 수가 바뀐 플레이리스트 id를 쿠키에 함께 남기고 그 플레이리스트만 개별 조회 값으로 덮어씀
- [x] 곡 수 수정분(PR #12) 배포 후 재확인: Love wins all 추가 → 사이드바 4곡, `/api/playlists` 6회 모두 4, 페이지 이동·새로고침 2회 후에도 4곡
- [ ] 미적용: 통계 페이지 톱 트랙 목록(행 전체가 `<button>`이라 버튼 중첩 불가), 플레이리스트 상세·재생 중 패널

### Phase 68: Dependabot PR 정리 ✅
- [x] PR #16 (next 16.5.1 등 minor/patch 6개) 로컬 검증: lint 0 errors, typecheck, build, audit(high) 통과, 프로덕션 빌드 주요 경로 응답 확인
- [x] PR #14 (typescript 7.0.2) 실패 원인 확인: typescript-eslint가 TS 7 미지원 → 보류
- [x] PR #17 (@types/node 26) 검토: 런타임이 Node 24라 타입이 앞서감 → 보류
- [x] `.github/dependabot.yml`에 위 두 건 ignore 규칙 추가
- [x] PR #16 병합(d10dc36), PR #14·#17 닫기

### Phase 69: TypeScript 6 업데이트 ✅
- [x] PR #19 (@types/node 25.9.13, @types/react 19.3.4) 병합
- [x] PR #20 (typescript 5.9.3 → 6.0.3): `tsconfig.json`에 `types` 명시해 Spotify SDK 타입 누락 해결
- [x] 검증: lint 0 errors, typecheck, build, audit(high) 통과

## Notes

<!-- 필요시 추가 항목을 덧붙입니다. -->

- 진행할 때마다 Phase 상태를 업데이트하세요: ⏸️ 대기 → 🔄 진행 중 → ✅ 완료
- 결정 사항은 findings.md의 Technical Decisions에 기록하세요.
- 오류는 findings.md의 Issues Encountered에 기록하세요.
- 각 Phase 완료 시 progress.md에 작업 내역 + 파일 목록 기록하세요.
