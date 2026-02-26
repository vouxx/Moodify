# 기능 명세

## 프로젝트 개요

**Moodify** — Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트. 시간대/날씨/기분을 분석해 맞춤 음악 추천.

## 데이터 소스

- **음악 데이터**: Spotify Web API (트랙, 아티스트, 앨범, 검색, 탑 트랙/아티스트)
- **날씨 데이터**: OpenWeatherMap API (현재 위치 기반 날씨)
- **인증**: Spotify OAuth (NextAuth v4)
- **DB**: MongoDB (유저 설정, 리스닝 룸)
- **AI**: Google Gemini 2.0 Flash (퀴즈 무드 분석)

## 핵심 기능

### 1. Moody 무드 추천 (홈 `/`)
- **Moody 추천** (기본): 시간대 + 날씨 조건 → 자동 무드/기분 감지 → 즉시 추천
- **Moody에게 물어보기**: 5문항 퀴즈 (하루/활동/에너지/분위기/새로움) → Gemini AI 분석 → 추천
  - AI 실패 시 규칙 기반 폴백 자동 전환
  - Moody 캐릭터 코멘트 제공
- **직접 선택**: 사용자가 분위기(Mood) + 기분(Feeling) 직접 선택 → 추천
- 조건 → Spotify 장르/오디오 피처 매핑 → 추천 트랙 리스트

### 2. 나를 위한 추천 (`/for-you`)
- **Moody 개인화 인사**: 닉네임 + 시간대별 인사말 (moodyVoice)
- **시간대별 리스닝 패턴**: 최근 재생 시간대 분석 → 시간대별 카드 시각화 + 인사이트
- **무드 히스토리**: 추천 기록 MongoDB 저장 → 최근 무드 타임라인 (report 페이지에서 표시)
- **최근 재생**: Spotify recently-played 기반 히스토리
- **숨겨진 보석 추천**: 인기도 낮은 숨은 명곡 (popularity < 40) 필터링
- **최근 재생 기반 추천**: 최근 들은 곡의 아티스트 장르 분석 → 유사 트랙 추천
- **관련 아티스트 트랙**: 관련 아티스트 원형 스크롤 + 대표곡 재생 가능
- **장르 추천**: 탑 아티스트의 장르 분석 → "OO의 팬이라면" 섹션
- **다시 들어볼까?**: 이전에 많이 들었지만 최근엔 안 듣는 곡 재발견
- **이 곡이 좋았다면**: 특정 곡 기반 유사 트랙 추천
- **신곡 알림**: 좋아하는 아티스트의 최근 30일 내 신곡
- **계절 추천**: 현재 계절에 어울리는 음악 (봄/여름/가을/겨울 장르 매핑)

### 3. 검색 (`/search`)
- **Header 검색바**: 디바운스 입력 + 드롭다운 빠른 결과 (Ctrl+K 단축키)
- **검색 결과 페이지**: 카테고리 탭 (전체/트랙/아티스트/앨범/플레이리스트)
- **최근 검색**: localStorage 기반 검색 히스토리

### 4. 재생 통계 (`/stats` → `/report` 리다이렉트)
- **탑 트랙/아티스트**: 기간별 (4주 / 6개월 / 전체) 랭킹
- **장르 분포**: CSS 바 차트 시각화
- **통계 요약**: 플레이리스트 수, 저장 곡 수, 청취 시간, 유니크 아티스트, 평균 길이, 반복률
- Spotify top tracks/artists API 활용

### 5. 같이 듣기 (`/listen-together`)
- **리스닝 룸**: 방 생성 → 6자리 코드 공유 → 참여 (최대 8명)
- **동기화**: 5초 간격 폴링 기반 재생 동기화
- **MongoDB 기반**: 방 상태 영속화

### 6. 플레이리스트 관리
- **생성**: 이름/설명 입력 → Spotify에 플레이리스트 생성
- **추천 저장**: 추천 결과 → "플레이리스트로 저장" 버튼
- **트랙 추가/제거**: 기존 플레이리스트에 트랙 관리
- **편집**: 이름/설명 수정 (소유자만)
- **무한 스크롤**: IntersectionObserver 기반 50개씩 렌더링
- **플레이리스트 분석**: 상위 아티스트, 유니크 아티스트/앨범/트랙 수, 평균/총 재생 시간, Moody AI 코멘트
- **플레이리스트 추천**: 상위 아티스트 기반 관련 트랙 추천 + 바로 추가 기능

### 7. 다크/라이트 테마
- CSS 변수 오버라이드 (`html.light` 클래스)
- localStorage 영속화
- Header에 해/달 아이콘 토글

### 8. 공유 기능
- Web Share API + 클립보드 복사 폴백
- 현재 재생 트랙 / 트랙 리스트 공유
- 토스트 알림 ("링크가 복사되었습니다")

### 9. 크로스페이드
- 트랙 전환 시 볼륨 페이드 아웃/인 (0~12초)
- requestAnimationFrame 기반 부드러운 볼륨 램프
- SDK 단일 플레이어 제약 → 볼륨 기반 방식

### 10. 음악 취향 리포트 (`/report`)
- **취향 요약**: 장르 다양성 점수, 평균 인기도, 아티스트/장르 수
- **장르 분포**: 상위 10개 장르 바 차트
- **무드 프로필**: 90일간 무드 분포 (mood_history 기반)
- **리스닝 패턴**: 시간대별 재생 분석
- **뱃지**: 장르 탐험가, 숨은 보석 사냥꾼, 트렌드세터, 올빼미/아침형 리스너, 무드 마스터

### 11. 비주얼라이저
- 전체 화면 오버레이
- 탭 오디오 캡처 (getDisplayMedia)
- 앨범 커버 + 트랙 정보 + 재생 컨트롤

### 12. 모바일 UI
- **하단 네비게이션**: 홈/검색/추천/통계/보관함 5탭 (태블릿 이상에서 숨김)
- **미니 플레이어**: 현재 트랙 + 재생/일시정지/다음 컨트롤 (56px)
- **확장 플레이어**: 풀스크린 앨범 커버 + 전체 컨트롤 + 스와이프 닫기
- **모바일 보관함**: 플레이리스트 목록 모달
- **네비게이션 통일**: 데스크탑 사이드바 = 모바일 하단 (홈/검색/Pick/노트/보관함)

### 13. Moody 개인화 시스템
- **Moody Voice**: 시간대/닉네임/취향 기반 개인화 인사말 생성 (8개 함수)
- **닉네임**: MongoDB 저장 + sessionStorage 캐시 (useMoodyNickname 훅)
- **MoodyMessage**: 아바타 + 메시지 재사용 컴포넌트
- **무드 추정**: 장르 키워드 60개+ → 10가지 무드 매핑 (estimateMood)
- **채팅 모드**: 자연어 입력 → Gemini AI 분석 → 무드/기분/장르 추출

## 장르-조건 매핑

| 조건 | 매핑 예시 |
|------|-----------|
| 맑은 날 + 신남 | pop, dance, happy |
| 비 오는 날 + 차분 | acoustic, ambient, chill |
| 흐린 날 + 우울 | indie, sad, blues |
| 눈 오는 날 + 로맨틱 | jazz, r-n-b, soul |
| 운동 중 + 에너지 | edm, hip-hop, work-out |

## UI 구성

- **홈 (`/`)**: Moody 추천 / Moody에게 물어보기 / 직접 선택 탭 + 추천 트랙 + "나를 위한 추천" 링크
- **나를 위한 추천 (`/for-you`)**: Moody 인사 + 최근 재생 + 숨은 명곡 + 다시 듣기 + 유사 트랙 + 신곡 + 계절 추천 + 관련 아티스트 + 장르 추천
- **취향 리포트 (`/report`)**: 이번 주 요약 + 감정 기록(타임라인 + 지난주 비교) + 나의 취향(장르 분포 + 무드 프로필) + 리스닝 패턴 + 뱃지 + Top 아티스트&트랙
- **About (`/about`)**: 프로젝트 소개 + 기능 목록 + 기술 스택 + 데이터 출처
- **검색 (`/search`)**: 카테고리별 검색 결과
- **통계 (`/stats`)**: 탑 트랙/아티스트/장르 대시보드
- **같이 듣기 (`/listen-together`)**: 방 생성/참여/동기화
- **왼쪽 사이드바**: 네비게이션 (홈, 검색, Moody Pick, Moody 노트) + 라이브러리
- **하단 플레이어**: 재생 컨트롤 + 크로스페이드 설정
- **Header**: 검색바 + 테마 토글 + 유저 메뉴 (비로그인 시 BiUser 드롭다운)

## 12. E2E 테스트 (Playwright)
- **빌드 검증**: `next build` 에러 없이 완료 확인
- **UI 스모크 테스트**: 전체 페이지 라우트 HTTP 200 + LandingScreen 렌더링 확인
- **DOM 구조 검증**: 타이틀, html lang 속성, 페이지 에러 없음 확인
- Chromium 기반, dev 서버 자동 시작
- `npm run test:e2e`로 실행

### 14. 취향 블렌드
- 6자리 코드로 두 사용자 취향 비교
- 블렌드 생성 → 코드 공유 → 친구 참여 → 즉시 비교
- 호환성 점수 (0~100): Jaccard 장르 유사도 40% + 무드 코사인 유사도 30% + 에너지 근접도 30%
- 5단계 레이블 (소울메이트/음악 친구/다양한 조합/정반대 매력/미지의 영역)
- 공통/고유 장르 시각화 + 공통 아티스트 수
- MongoDB blends 컬렉션 (24시간 TTL), 5초 폴링 대기

### 15. 음악 일기
- **Moody 노트 통합**: 취향 분석(`/report`)과 음악 일기(`/diary`)를 "Moody 노트" 탭으로 통합, 탭 전환 UI
- **공유 레이아웃**: Next.js route group `(moody-note)` — MoodyMessage + 탭바 고정, 전환 시 레이아웃 점프 방지
- **2컬럼 레이아웃** (PC): 캘린더 50% + 상세 패널 50%, 스크롤 없이 뷰포트 고정
- **1컬럼 레이아웃** (모바일): 캘린더 위 + 상세 아래 스택
- 월별 캘린더 뷰 (무드 컬러 도트 표시)
- **무드 직접 선택**: 10가지 무드 버튼 (이모지 + 라벨, 토글 방식), diary_notes에 mood 필드 저장
- 메모 작성/수정/삭제 (500자 제한, MongoDB diary_notes 컬렉션)
- textarea 영역 flex-1 확장 (패널 남은 공간 꽉 채움)
- 월간 요약 (추천 횟수, 무드 종류, 메모 수)
- 월 이동 네비게이션
- Moody 캐릭터 인사말

### 16. AI DJ 모드
- 플레이어 하단 DJ 토글 버튼 (TbWaveSine 아이콘)
- 활성 시: 큐 잔여 3곡 이하일 때 자동으로 비슷한 트랙 10곡 프리페치
- 시드 아티스트 top-tracks + related-artists 기반 (Gemini 미사용)
- 1분 서버 캐시, djFetchingRef 중복 방지
- djMode 설정 MongoDB 영속화 (디바이스 간 동기화)
- 데스크탑 + 모바일 확장 플레이어 둘 다 지원

### 17. 가사 무드 분석
- 가사 하단 "Moody에게 이 가사 분석 맡기기" 버튼
- Gemini 2.0 Flash로 가사 → 무드/테마/감정 분석
- 무드 뱃지 (색상 코딩) + 감정 뱃지 + #테마 태그
- Moody 캐릭터 코멘트 (친근한 반말)
- 10분 서버 캐시 (동일 곡 재요청 방지)

### 18. 디바이스 패널 강화
- 활성 기기 강조 (초록 도트 + "이 기기에서 재생 중")
- 활성 기기 볼륨 슬라이더 (200ms 디바운스)
- 새로고침 버튼 (로딩 애니메이션)
- getDeviceComment() — 기기 타입별 Moody 코멘트

### 19. PWA
- manifest.json (standalone, theme_color: #c97282)
- 앱 아이콘 (192x192, 512x512, maskable, apple-touch)
- **스플래시 스크린**: 18개 디바이스 × light/dark = 36개 이미지 (iPhone SE~16 Pro Max, iPad 9.7"~Pro 12.9")
  - `apple-touch-startup-image` 메타태그 (device-width/height + DPR + prefers-color-scheme media query)
  - 앱 그라데이션 배경 + 중앙 아이콘 디자인, JPEG 포맷 (총 1.9MB)
  - `npm run generate:splash`로 재생성 가능 (scripts/generate-splash.mjs)
- Service Worker (오프라인 네비게이션 폴백)
- 프로덕션에서만 SW 등록
- 오프라인 페이지 (MoodyAvatar + 재시도 버튼)

### 20. 게스트 모드 (비로그인 접근)
- **시작하기 → 게스트 진입**: Spotify 로그인 없이 앱 UI 탐색 가능
- **AppGate 컴포넌트**: 세션/게스트 플래그(localStorage) 기반 라우팅
- **로그인 유도**: 기능 버튼 클릭 시 Spotify OAuth 리다이렉트
- **비로그인 안내 화면**: Moody Pick / Moody 노트 / 음악 일기 각각 Moody 캐릭터 + 기능 소개 카드 + 로그인 CTA
- **홈 페이지 배너**: 비로그인 시 "음악 추천을 받으려면 Spotify 로그인이 필요해요" 안내

### 21. 데이터 영속성 강화
- **플레이리스트 핀**: localStorage + MongoDB 이중 저장 (새로고침 후 즉시 복원)
- **온보딩 상태**: localStorage + MongoDB 이중 체크 (서버 실패 시에도 재질문 방지)
- **Preferences API 통합 캐시**: 모듈 레벨 캐시로 3곳 동시 호출 → 1회 네트워크 요청 (30초 TTL)

### 23. About 페이지 (`/about`)
- 프로젝트 소개 (Moodify 설명)
- 17개 주요 기능 목록 (아이콘 + 설명 카드)
- 기술 스택 9개 (Next.js, React, TypeScript, Tailwind, NextAuth, MongoDB, Spotify API, OpenWeatherMap, Gemini)
- 데이터 출처 4개 (Spotify, OpenWeatherMap, MongoDB, Gemini)
- 크레딧 + 앱 버전 표시
- 비로그인 상태에서도 접근 가능 (PUBLIC_PATHS)

### 24. 로그인 버튼 드롭다운
- 비로그인 시: BiUser 아이콘 → 드롭다운 (로그인 + About)
- glass-panel 스타일 (UserMenu와 동일)
- 외부 클릭 시 닫힘

### 22. 프로덕션 로딩 최적화
- **Dynamic imports**: Player, RightSidePanel, FullscreenPlayer, KeyboardShortcuts, MobileNav, MiniPlayer, MobileExpandedPlayer 7개 컴포넌트 코드 스플리팅
- **Preconnect/DNS-prefetch**: Spotify CDN (i.scdn.co, api.spotify.com, sdk.scdn.co) 사전 연결
- **Console 제거**: 프로덕션 빌드에서 error/warn 제외 console 자동 제거
- **패키지 최적화**: react-icons/md, react-icons/lu optimizePackageImports 추가

## 기술 요구사항

- Next.js 16 (Turbopack) + App Router
- React 19
- Tailwind CSS v4 (`@theme` CSS 변수)
- TypeScript 5
- MongoDB (유저 설정, 리스닝 룸)
- Spotify Web API + OpenWeatherMap API
- NextAuth v4 (Spotify Provider)
- Playwright (E2E 테스트)
- OAuth Scopes: `user-read-email`, `user-read-private`, `streaming`, `user-read-playback-state`, `user-modify-playback-state`, `user-read-recently-played`, `user-top-read`, `user-library-read`, `user-library-modify`, `playlist-read-private`, `playlist-modify-public`, `playlist-modify-private`
