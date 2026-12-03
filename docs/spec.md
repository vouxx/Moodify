# Feature Specification: Moodify

<!--
제품 요구사항을 정의하는 문서입니다.
PRD(Product Requirements Document) 수준으로 작성하며, 기술적인 세부사항은
포함하지 않습니다.

포함하지 않는 내용 (plan.md, findings.md에서 다룸):
- 도메인 모델 (Aggregate, Entity, Value Object, Exception 등)
- 동작 방식의 코드 예시
- 기술적 구현 세부사항
-->

## Overview

**Moodify** — Moody AI 캐릭터 기반 음악 추천 스트리밍 사이트. 시간대/날씨/기분을 분석해 맞춤 음악 추천.

### 데이터 소스

- **음악 데이터**: Spotify Web API (트랙, 아티스트, 앨범, 검색, 탑 트랙/아티스트)
- **날씨 데이터**: OpenWeatherMap API (현재 위치 기반 날씨)
- **인증**: Spotify OAuth (NextAuth v4)
- **DB**: Supabase PostgreSQL (유저 설정, 리스닝 룸)
- **AI**: Google Gemini 2.5 Flash (퀴즈 무드 분석, 채팅 무드 추출, 가사 분석)

### 장르-조건 매핑

| 조건 | 매핑 예시 |
|------|-----------|
| 맑은 날 + 신남 | pop, dance, happy |
| 비 오는 날 + 차분 | acoustic, ambient, chill |
| 흐린 날 + 우울 | indie, sad, blues |
| 눈 오는 날 + 로맨틱 | jazz, r-n-b, soul |
| 운동 중 + 에너지 | edm, hip-hop, work-out |

### UI 구성

- **홈 (`/`)**: Moody 추천 / Moody에게 물어보기 / 직접 선택 탭 + 추천 트랙 + "나를 위한 추천" 링크
- **나를 위한 추천 (`/for-you`)**: Moody 인사 + 최근 재생 + 숨은 명곡 + 다시 듣기 + 유사 트랙 + 신곡 + 계절 추천 + 관련 아티스트 + 장르 추천
- **취향 리포트 (`/report`)**: 이번 주 요약 + 감정 기록(타임라인 + 지난주 비교) + 나의 취향(장르 분포 + 무드 프로필) + 리스닝 패턴 + 뱃지 + Top 아티스트&트랙
- **About (`/about`)**: 프로젝트 소개 + 기능 목록 + 기술 스택 + 데이터 출처
- **검색 (`/search`)**: 카테고리별 검색 결과
- **통계**: 탑 트랙/아티스트/장르 대시보드는 취향 리포트(`/report`)에 통합 — `/stats`는 `/report`로 리다이렉트만 수행
- **같이 듣기 (`/listen-together`)**: 방 생성/참여/동기화
- **왼쪽 사이드바**: 네비게이션 (홈, 검색, Moody Pick, Moody 노트) + 라이브러리
- **하단 플레이어**: 재생 컨트롤 + 크로스페이드 설정
- **Header**: 검색바 + 테마 토글 + 유저 메뉴 (비로그인 시 드롭다운)

## User Scenarios & Testing (mandatory)

### User Story 1: Moody 무드 추천

- As: 음악을 듣고 싶은 사용자는
- I: 현재 기분과 상황에 맞는 음악을 추천받을 수 있다
- So: 별도의 검색 없이 즉시 분위기에 맞는 음악을 들을 수 있도록

#### Acceptance Scenarios

Scenario 1: **자동 추천**

- Given: 로그인 상태에서 홈 페이지 접속
- When: "Moody 추천" 탭을 선택하면
- Then: 시간대 + 날씨 기반으로 자동 무드 감지 → 추천 트랙 리스트 표시

Scenario 2: **퀴즈 추천**

- Given: 홈 페이지에서 "Moody에게 물어보기" 탭 선택
- When: 5문항 퀴즈를 완료하면
- Then: Gemini AI 분석 → 무드/기분/장르 추출 → 추천 트랙 표시 (AI 실패 시 규칙 기반 폴백)

Scenario 3: **직접 선택**

- Given: 홈 페이지에서 "직접 선택" 탭 선택
- When: 분위기/기분/상황/장르/국가/연대/템포 중 원하는 조건 선택
- Then: 선택 조건 기반 Spotify 검색 → 추천 트랙 표시

### User Story 2: 개인화 추천

- As: 자신의 취향을 분석받고 싶은 사용자는
- I: Moody Pick 페이지에서 맞춤 추천을 확인할 수 있다
- So: 새로운 음악을 발견하고 취향을 넓힐 수 있도록

#### Acceptance Scenarios

Scenario 1: **숨겨진 보석 추천**

- Given: For-You 페이지 접속
- When: 페이지 로딩 완료 시
- Then: 인기도 40 미만의 숨은 명곡 리스트 표시

Scenario 2: **계절 추천**

- Given: For-You 페이지 접속
- When: 현재 계절 판별
- Then: 계절에 맞는 장르의 음악 추천 표시

### User Story 3: 플레이리스트 관리

- As: 음악을 정리하고 싶은 사용자는
- I: 플레이리스트를 생성/편집/삭제하고 추천 트랙을 저장할 수 있다
- So: Spotify에 영구적으로 플레이리스트를 관리할 수 있도록

#### Acceptance Scenarios

Scenario 1: **플레이리스트 생성**

- Given: 로그인 상태
- When: 사이드바 "+" 버튼 → 이름/설명 입력 → 생성
- Then: Spotify에 플레이리스트 생성 + 사이드바에 즉시 표시

Scenario 2: **플레이리스트 삭제**

- Given: 플레이리스트 상세 페이지
- When: 휴지통 아이콘 클릭 → 확인
- Then: Spotify에서 unfollow + 사이드바에서 즉시 제거

## Functional Requirements (mandatory)

### 핵심 기능

- FR-1: MUST Moody 무드 추천 — 시간대 + 날씨 → 자동 무드 감지 → Spotify 장르 검색 → 추천
- FR-2: MUST Moody에게 물어보기 — 5문항 퀴즈 → Gemini AI 분석 → 추천 (AI 실패 시 규칙 기반 폴백)
- FR-3: MUST 직접 선택 — 분위기(10)/기분(10)/상황(10)/장르(12)/국가(6)/연대(7)/템포(4) = 59개 선택지
- FR-4: MUST 나를 위한 추천 (`/for-you`) — 최근 재생/숨은 명곡/다시 듣기/유사 트랙/신곡/계절/관련 아티스트/장르 추천
- FR-5: MUST 검색 — Header 검색바 (디바운스 + Ctrl+K) + 카테고리 탭 (전체/트랙/아티스트/앨범/플레이리스트)
- FR-6: MUST 플레이리스트 CRUD — 생성/편집/삭제/트랙 추가·제거 + 무한 스크롤 + 분석 + 추천
- FR-7: MUST 재생 — Spotify Web Playback SDK + HTML5 Audio 프리뷰 + 크로스페이드
- FR-8: MUST 다크/라이트 테마 — CSS 변수 오버라이드 + localStorage 영속화

### 개인화

- FR-9: MUST Moody 개인화 시스템 — Moody Voice (8개 인사말), 닉네임, MoodyMessage, 무드 추정
- FR-10: MUST 음악 취향 리포트 (`/report`) — 취향 요약/장르 분포/무드 프로필/리스닝 패턴/뱃지
- FR-11: SHOULD AI DJ 모드 — 큐 잔여 3곡 이하 시 자동 유사 트랙 10곡 프리페치
- FR-12: SHOULD 가사 무드 분석 — Gemini AI 가사 분석 (무드/테마/감정 + Moody 코멘트)
- FR-13: SHOULD 주간 리캡 — 이번 주 청취 요약 카드

### 소셜/공유

- FR-14: SHOULD 같이 듣기 — 리스닝 룸 (6자리 코드, 최대 8명, 5초 폴링 동기화)
- FR-15: SHOULD 취향 블렌드 — 두 사용자 취향 비교 (호환성 점수 0~100)
- FR-16: MUST 공유 기능 — Web Share API + 클립보드 폴백 + 토스트 알림

### 플랫폼

- FR-17: MUST 모바일 UI — 하단 네비(4탭) + 미니 플레이어 + 확장 플레이어 + 보관함 모달
- FR-18: MUST PWA — manifest.json + Service Worker + 정적 오프라인 폴백(`public/offline.html`) + 스플래시 스크린 36개
- FR-19: MUST 게스트 모드 — 비로그인 앱 UI 탐색 + 기능별 로그인 유도
- FR-20: SHOULD 비주얼라이저 — 전체 화면 오버레이 + 탭 오디오 캡처
- FR-21: MUST 디바이스 패널 — 활성 기기 강조/볼륨 슬라이더/새로고침/Moody 코멘트

### 데이터/성능

- FR-22: MUST 데이터 영속성 — localStorage + 서버 DB 이중 저장 (핀, 온보딩, Preferences)
- FR-23: MUST 재생 통계 — 탑 트랙/아티스트 기간별 랭킹 + 장르 분포 (`/report`에 통합, `/stats` → `/report` 리다이렉트)
- FR-24: MUST 로딩 최적화 — Dynamic import 9개 (`layout.tsx`) + Preconnect + Console 제거 + 패키지 최적화
- FR-25: MUST About 페이지 — 프로젝트 소개 + 기능 목록 + 기술 스택 (PUBLIC_PATHS)
- FR-26: MUST 보안 헤더 — X-Content-Type-Options, Referrer-Policy, Permissions-Policy, CSP `frame-ancestors` (X-Frame-Options 대신 사용, localhost는 개발 환경에서만 허용)
- FR-27: MUST E2E 테스트 — Playwright 빌드 검증 + 라우트 스모크 테스트 + 오프라인 폴백 검증 (`e2e/smoke.spec.ts` 14개, `e2e/api-reduction.spec.ts` 17개)

## Constraints (mandatory)

- CON-1: MUST Next.js 16 (Turbopack) + App Router
- CON-2: MUST React 19
- CON-3: MUST Tailwind CSS v4 (`@theme` CSS 변수)
- CON-4: MUST TypeScript 5
- CON-5: MUST Supabase PostgreSQL — `moodify` 스키마 (유저 설정, 리스닝 룸, 무드 히스토리, 블렌드)
- CON-6: MUST Spotify Web API + OpenWeatherMap API
- CON-7: MUST NextAuth v4 (Spotify Provider) + Bearer 토큰 폴백 (모바일 앱 지원)
- CON-8: MUST Playwright (E2E 테스트)
- CON-9: MUST OAuth Scopes: `user-read-email`, `user-read-private`, `streaming`, `user-read-playback-state`, `user-modify-playback-state`, `user-read-recently-played`, `user-top-read`, `playlist-read-private`, `playlist-modify-public`, `playlist-modify-private`
- CON-10: MUST Spotify 개발 모드 rate limit 대응 (spotifyFetch 세마포어 큐 + 쿨다운)
- CON-11: MUST Spotify 2026.02 API 엔드포인트 변경 대응 (`/me/playlists`, `/playlists/{id}/items`)

## Success Criteria (mandatory)

- SC-1: `npm run build` 에러 없이 완료
- SC-2: `npm run test:e2e` 전체 통과
- SC-3: `npm audit` 0 vulnerabilities
- SC-4: Spotify 429 rate limit 발생 시 자동 재시도 + 쿨다운으로 사용자 경험 유지
- SC-5: 모바일/태블릿/데스크탑 반응형 UI 정상 동작
- SC-6: 비로그인 게스트 모드에서 앱 UI 탐색 가능 + 기능 사용 시 로그인 유도
- SC-7: PWA 설치 + 오프라인 폴백 정상 동작
