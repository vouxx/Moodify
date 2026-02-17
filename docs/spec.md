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
- **최근 재생**: Spotify recently-played 기반 히스토리
- **최근 재생 기반 추천**: 최근 들은 곡의 아티스트 장르 분석 → 유사 트랙 추천
- **장르 추천**: 탑 아티스트의 장르 분석 → "OO의 팬이라면" 섹션

### 3. 검색 (`/search`)
- **Header 검색바**: 디바운스 입력 + 드롭다운 빠른 결과 (Ctrl+K 단축키)
- **검색 결과 페이지**: 카테고리 탭 (전체/트랙/아티스트/앨범/플레이리스트)
- **최근 검색**: localStorage 기반 검색 히스토리

### 4. 재생 통계 (`/stats`)
- **탑 트랙/아티스트**: 기간별 (4주 / 6개월 / 전체) 랭킹
- **장르 분포**: CSS 바 차트 시각화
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

### 10. 비주얼라이저
- 전체 화면 오버레이
- 탭 오디오 캡처 (getDisplayMedia)
- 앨범 커버 + 트랙 정보 + 재생 컨트롤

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
- **나를 위한 추천 (`/for-you`)**: 최근 재생 + 최근 기반 추천 + 장르 추천
- **검색 (`/search`)**: 카테고리별 검색 결과
- **통계 (`/stats`)**: 탑 트랙/아티스트/장르 대시보드
- **같이 듣기 (`/listen-together`)**: 방 생성/참여/동기화
- **왼쪽 사이드바**: 네비게이션 (홈, 나를 위한 추천, 검색, 통계, 같이 듣기) + 라이브러리
- **하단 플레이어**: 재생 컨트롤 + 크로스페이드 설정
- **Header**: 검색바 + 테마 토글 + 유저 메뉴

## 기술 요구사항

- Next.js 16 (Turbopack) + App Router
- React 19
- Tailwind CSS v4 (`@theme` CSS 변수)
- TypeScript 5
- MongoDB (유저 설정, 리스닝 룸)
- Spotify Web API + OpenWeatherMap API
- NextAuth v4 (Spotify Provider)
- OAuth Scopes: `user-read-email`, `user-read-private`, `streaming`, `user-read-playback-state`, `user-modify-playback-state`, `user-read-recently-played`, `user-top-read`, `user-library-read`, `user-library-modify`, `playlist-read-private`, `playlist-modify-public`, `playlist-modify-private`
