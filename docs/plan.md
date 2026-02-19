# 구현 계획

## Phase 1: 프로젝트 기반 정리 ✅
- 기존 코드 정리 (메타데이터, 타이틀 변경)
- Spotify OAuth 토큰 플로우 정비 (access_token 확보)
- 환경변수 정리 (OpenWeatherMap API 키 추가)

## Phase 2: API 레이어 ✅
- Spotify API 유틸 구축 (장르 목록, 추천, 트랙 검색)
- OpenWeatherMap API 연동 (현재 위치 날씨 조회)
- 조건-장르 매핑 로직 (mood/weather/feeling → genre + audio features)

## Phase 3: 추천 UI ✅
- 메인 페이지 - 조건 선택 UI (분위기/날씨/기분 카드)
- 추천 결과 트랙 리스트 UI
- 오른쪽 사이드바 - 날씨 위젯 + 추천 히스토리

## Phase 4: 플레이어 연동 ✅
- 추천 트랙 → 플레이어 재생 연결
- 트랙 리스트 ↔ 플레이어 상태 동기화

## Phase 5: 마무리 ✅
- 반응형 대응
- 에러 핸들링 / 로딩 상태
- 전체 패키지 최신화 (Next.js 16 + React 19 + Tailwind 4)

## Phase 6: 10대 기능 확장 ✅

### 6-1. MongoDB 기반 (F10)
- MongoClient 싱글턴 (HMR 대응 global 패턴)
- 유저 설정 API (GET/PUT `/api/user/preferences`)

### 6-2. 검색 (F1)
- Spotify Search API 프록시 (`/api/search`)
- Header 검색바 (디바운스 + 드롭다운 + Ctrl+K)
- 검색 결과 페이지 (`/search`) — 카테고리 탭

### 6-3. 공유 (F5)
- Web Share API + 클립보드 폴백
- 토스트 알림 시스템 (ToastProvider Context)

### 6-4. 최근 재생 기반 추천 (F2)
- 최근 재생 아티스트 장르 분석 → 유사 트랙 추천 API
- 수평 스크롤 카드 컴포넌트

### 6-5. 통계 대시보드 (F6)
- 탑 트랙/아티스트 API + 장르 분포
- `/stats` 페이지 — 기간 선택 (4주/6개월/전체)

### 6-6. 다크/라이트 테마 (F3)
- CSS 변수 오버라이드 (`html.light`)
- ThemeProvider Context + localStorage 영속화

### 6-7. 플레이리스트 CRUD (F4)
- 생성/편집/트랙 추가·제거 API
- 모달 UI + "플레이리스트로 저장" 버튼
- OAuth scope에 playlist-modify 추가

### 6-8. AI 자동 무드 감지 (F8)
- 시간대 + 날씨 규칙 기반 자동 무드 선택
- 홈 페이지 자동/수동 모드 탭

### 6-9. 크로스페이드 (F7)
- requestAnimationFrame 볼륨 램프 훅
- 크로스페이드 시간 설정 슬라이더 (0~12초)

### 6-10. 같이 듣기 (F9)
- MongoDB 기반 리스닝 룸 (방 생성/참여/동기화)
- 5초 간격 폴링 동기화
- `/listen-together` + `/listen-together/[code]` 페이지

## Phase 7: 홈 페이지 재구성 ✅
- 홈 페이지를 AI 무드 추천 중심으로 재구성
- 최근 재생/장르 추천을 `/for-you` 페이지로 분리
- NavigationMenu에 "나를 위한 추천" 링크 추가

## Phase 8: UX 개선 ✅
- 셔플/반복 설정 MongoDB 기기 간 동기화
- Header 뒤로가기/앞으로가기 동작 연결
- playId 카운터로 재생 트리거 분리 (자동 재생 방지)
- 트랙 클릭 시 큐 회전, 추천 fetch 시 큐 미변경

## Phase 9: Moody AI 캐릭터 + 퀴즈 추천 ✅
- "AI" → "Moody" 캐릭터 브랜딩 (친근한 대화 느낌)
- 5문항 퀴즈 추천 시스템 (하루/활동/에너지/분위기/새로움)
- Gemini 2.0 Flash AI 연동 (퀴즈 분석 → mood/feeling/genres/comment)
- AI 실패 시 규칙 기반 폴백 무중단 전환
- 홈 3모드 탭: Moody 추천 / Moody에게 물어보기 / 직접 선택

## Phase 10: UI/UX 디자인 개선 ✅
- 시작화면 blob 애니메이션, 그라디언트 타이틀, 등장 모션
- 로고 리디자인 (Moody 글로우 링 SVG)
- 폰트 계층 통일 (페이지 헤더 2xl/3xl → 섹션 lg → 본문 sm → 보조 xs)
- PiP 정사각형 앨범 커버 + hover 오버레이

## Phase 11: Liquid Glass 리디자인 ✅
- Apple Liquid Glass 위젯 스타일 전체 적용
- `.glass-panel` / `.glass-player` CSS 유틸리티
- 패널 간격, 다크 모드 반투명, 컬러 통일 (text-pink)

## Phase 12: Spotify API 429 대응 + 호출 구조 최적화 ✅
- `spotifyFetch` 직렬 큐 + 429 재시도 유틸리티
- 전체 API 라우트에 적용 (15개)
- `/api/for-you` 통합 엔드포인트 (14 → 5~7 호출)
- React Strict Mode AbortController 이슈 수정
- 기존 라우트 캐시 추가 + 불필요 호출 제거

## Phase 13: UX 폴리싱 + API 안정화 ✅
- 시작화면 문구/아바타 조정
- 아티스트 페이지 403/400 → Search API 폴백 + limit 제거
- React Strict Mode OFF (API 2배 호출 방지)
- spotifyFetch 튜닝 (재시도 2회, 대기 3s 상한)
- Playlists 큐 분리 (블로킹 해소)
- MarqueeText 바운스 스크롤 컴포넌트
- 패널 패딩 통일 (부모에서 일괄 관리)

## Phase 14: 코드 최적화 + 리팩토링 ✅
- 성능 최적화 (dynamic import, React.memo, image formats)
- 중복 유틸리티 추출 (shuffle, getAlbumImage, calcGenreDistribution)
- API 라우트 정리 (캐시, LRU, try-catch)
- any 타입 제거 (4개 타입 인터페이스 정의)
- 대형 파일 리팩토링 (page.tsx 599→536줄)
- CSS 정리 (미사용 keyframes 제거)

## Phase 15: 레거시 정리 + API 호출 최적화 ✅
- 버그 수정 (플레이리스트 429, repeat "one" 리셋)
- 미사용 파일 삭제 (token.ts, getProfile.js 등 5개)
- axios 제거, TypeScript 5.9.3 업그레이드
- spotifyFetch 큐 딜레이 200→100ms
- for-you 장르 검색 통합 (5-7회 → 2회)
- 5개 라우트 캐시 추가

## Phase 16: 플레이리스트 상세페이지 429 안정화 ✅
- API 패턴 앨범과 통일 (HTTP 에러 직접 반환)
- 서버 Retry-After 존중 (최대 5초 cap, 1회 재시도)
- 서버 캐시 TTL 5분 통일

## Phase 17: 직접 선택 모드 카테고리 확장 ✅
- Mood 5→10, Feeling 5→10 확장
- 5개 카테고리 추가: Situation(10), Genre(12), Region(6), Decade(7), Tempo(4)
- 총 선택지 10개 → 59개
- Gemini 프롬프트 + 퀴즈 매핑 확장

## Phase 18: 나를 위한 추천 5대 기능 확장 ✅
- 숨겨진 보석 추천 (popularity < 40)
- 관련 아티스트 트랙 + 대표곡 재생
- 시간대별 리스닝 패턴 (5개 시간대 분석)
- 무드 히스토리 (MongoDB, 타임라인)
- 음악 취향 리포트 (/report, 6개 뱃지)

## Phase 19: 플레이리스트 전체 트랙 로딩 + 무한 스크롤 ✅
- 플레이리스트 API: Spotify `next` URL 페이지네이션으로 전체 트랙 fetch (100개 제한 해제)
- Spotify 응답 형식 다양성 대응 (`data.tracks` vs `data.items` 폴백)
- `fetchWithRetry` 유틸 추출 (429 Retry-After 존중)
- PlaylistTrackTable: IntersectionObserver 무한 스크롤 (50개씩 렌더링)

## Phase 20: 모바일 UI + Moody 개인화 + For-You 확장 + 플레이리스트 분석 ✅

### 20-1. 모바일 UI
- 하단 5탭 네비게이션 (MobileNav) + 미니 플레이어 (MiniPlayer)
- 풀스크린 확장 플레이어 (MobileExpandedPlayer) — 스와이프 닫기 + 앨범 컬러
- 보관함 모달 (MobileLibrary) + 하단 여백 (MobileBottomSpacer)
- layout.tsx 모바일 레이어 통합

### 20-2. Moody 개인화 시스템
- moodyVoice.ts — 8개 인사말 생성 함수 (시간대/닉네임/취향 기반)
- useMoodyNickname 훅 — 닉네임 fetch + sessionStorage 캐시
- MoodyMessage 컴포넌트 — 아바타 + 메시지 재사용
- estimateMood.ts — 장르→무드 매핑 (60+ 키워드)

### 20-3. For-You 추천 4섹션 확장
- Rediscover (다시 듣기) + SimilarTracks (유사 트랙)
- NewReleases (신곡 알림, 30일 내) + SeasonalTracks (계절별)
- for-you API + ForYouData 타입 확장

### 20-4. 플레이리스트 분석 + 추천
- PlaylistAnalysis — 상위 아티스트, 통계, Moody AI 코멘트
- PlaylistRecommendations — 상위 아티스트 기반 추천 + 바로 추가

### 20-5. 통계 확장
- StatsOverview — 6개 요약 카드

## Phase 21: Playwright E2E 스모크 테스트 ✅
- `playwright.config.ts` — Chromium only, dev 서버 자동 시작, `e2e/` 디렉토리
- `e2e/smoke.spec.ts` — 14개 테스트 (빌드 검증 + 9개 라우트 LandingScreen + /stats 로딩 + DOM 구조 3개)
- `package.json` — `test:e2e`, `test:e2e:ui`, `test:e2e:headed` 스크립트
- `.gitignore` — Playwright 아티팩트 경로 추가

## Phase 22: 문서화 업데이트 ✅
- 전체 docs/ 파일 최신화 (누락된 Phase 20 기능 반영)
- README.md 최신화 (전체 기능, 테스트, 프로젝트 구조)

## Phase 23: 가사 무드 분석 ✅
- Gemini 2.0 Flash에 가사 텍스트 전송 → 무드/테마/감정 분석 + Moody 코멘트
- `src/app/api/lyrics-analyze/route.ts` — POST: { lyrics, trackName, artistName } → Gemini 분석, 10분 서버 캐시, 가사 3000자 제한
- `src/components/lyrics/LyricsAnalysis.tsx` — 분석 결과 카드 (무드 뱃지 + 테마 태그 + Moody 코멘트)
- `src/components/lyrics/LyricsPanel.tsx` — 가사 하단에 "이 가사 분석하기" 버튼 + LyricsAnalysis 연동
- 재사용: `/api/moody-analyze` Gemini 호출 패턴, `getCache/setCache` 서버 캐시

## Phase 24: AI DJ 모드 ✅
- 큐 끝나기 전 자동으로 비슷한 트랙 추가 (Gemini 미사용, 규칙 기반)
- `/api/dj-next` POST → Spotify recommendations API + 장르/에너지 기반 10곡
- playerContext에 djMode 상태 + handleEnded()에 DJ 프리페치 로직
- PlaybackControl + MobileExpandedPlayer에 DJ 토글 버튼

## Phase 25: 음악 일기 ✅
- 월별 캘린더 뷰 + 날짜별 무드 기록 + 메모 작성
- MongoDB diary_notes 컬렉션 (mood_history는 불변)
- CalendarGrid (무드 컬러 도트) + DayDetail (타임라인 + 메모 편집)
- NavigationMenu에 "음악 일기" 링크

## Phase 26: 취향 블렌드 ✅
- 6자리 코드로 두 사용자 취향 비교
- Jaccard 장르 유사도 40% + 무드 코사인 유사도 30% + 에너지 근접도 30%
- MongoDB blends 컬렉션 (24시간 TTL), 5초 폴링 대기
- BlendComparison (호환성 점수 시각화) + BlendPlaylist

## Phase 27: PWA ✅
- manifest.json + 앱 아이콘 + @ducanh2912/next-pwa
- 오프라인 폴백 페이지 (MoodyAvatar + 메시지)
- dev에서는 SW 비활성화

## Phase 28: 디바이스 패널 강화 ✅
- DeviceConnect에 볼륨 슬라이더 (200ms 디바운스)
- 활성 기기 강조 + 새로고침 버튼
- moodyVoice.ts에 getDeviceComment() 추가

## Phase 29: UI 통일 + 네비게이션 리팩토링 + 일기 강화 ✅
- 전 페이지 MoodyMessage size="lg" 통일
- 분석 + 일기 → "Moody 노트" 탭 합침 (Next.js route group)
- 블렌드/같이듣기 메뉴에서 제거
- 일기 2컬럼 레이아웃 (캘린더 + 상세 반반)
- 일기 무드 직접 선택 (10가지 무드 버튼)
- 크로스페이드 아이콘 정렬

## Phase 30: 게스트 모드 + 데이터 영속성 + 로딩 최적화 ✅

### 30-1. 게스트 모드
- AppGate 클라이언트 컴포넌트로 세션/게스트 분기 (layout.tsx Server Component 제약 우회)
- localStorage `moodify_guest` 플래그로 비로그인 앱 진입 허용
- 기능 버튼 클릭 시 `signIn("spotify")` 리다이렉트
- 비로그인 전용 안내 화면: for-you, report, diary에 Moody 캐릭터 + 기능 카드

### 30-2. 데이터 영속성
- localStorage + MongoDB 이중 저장 전략 (즉시 복원 + 서버 영속)
- 플레이리스트 핀: localStorage 마운트 즉시 복원 → 서버 데이터 도착 시 동기화
- 온보딩: localStorage 먼저 체크 → 서버 확인 → 서버 실패해도 재질문 방지
- Preferences API: prefetch.ts 모듈 캐시로 page.tsx, LibraryMenu, playerContext 3곳 통합

### 30-3. 로딩 최적화
- Dynamic import 7개 (코드 스플리팅으로 초기 번들 축소)
- Preconnect/DNS-prefetch로 Spotify CDN 사전 연결
- 프로덕션 console 제거 + 패키지 tree-shaking 강화
