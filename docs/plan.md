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
