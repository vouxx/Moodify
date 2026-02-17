# 작업 추적

## Current Phase: Phase 10 완료 ✅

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
