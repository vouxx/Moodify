# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [1.3.0](https://github.com/vouxx/Moodify/compare/v1.2.1...v1.3.0) (2026-02-24)


### 기능 추가

* 카피라이트 옆 앱 버전 표시 + npm run ship 자동 bump ([d6a4a7e](https://github.com/vouxx/Moodify/commit/d6a4a7ec27f1a175a2f6892bf4bd1054f5ebfaa3))

### [1.2.1](https://github.com/vouxx/Moodify/compare/v1.2.0...v1.2.1) (2026-02-24)


### 성능 개선

* 페이지 로딩 성능 개선 + Spotify API 호출 수 감축 ([cb5532c](https://github.com/vouxx/Moodify/commit/cb5532cf136f20c04ede1dda3ff251d2e4d62dec))

## [1.2.0](https://github.com/vouxx/Moodify/compare/v1.1.1...v1.2.0) (2026-02-23)


### 기능 추가

* 캐러셀 드래그 스크롤 + 데스크톱 화살표 버튼 + 재생목록 번호 핑크 통일 ([b29e17a](https://github.com/vouxx/Moodify/commit/b29e17a5d5d0562332d3e731b66158a8aa2abc5e))


### 버그 수정

* 로그아웃 시 게스트 모드 localStorage 초기화 → 랜딩 화면 정상 표시 ([fa91d33](https://github.com/vouxx/Moodify/commit/fa91d33a3c975213c3558495923dbba2895d9cd0))
* 토스트 메시지 라이트모드 가독성 수정 (glass-panel 테마 대응) ([aae5a54](https://github.com/vouxx/Moodify/commit/aae5a5465d152259e86a4fb9c2c9379cc13ac0fa))

### [1.1.1](https://github.com/vouxx/Moodify/compare/v1.1.0...v1.1.1) (2026-02-21)


### 리팩토링

* 카피라이트 사이드바 → 메인 레이아웃 하단 고정 배치 ([b021a5c](https://github.com/vouxx/Moodify/commit/b021a5c856b60b84a0d57db610afb4d0691da83f))
* Sign In 버튼 텍스트 한글화 (로그인) ([6889143](https://github.com/vouxx/Moodify/commit/68891437205e5acb89c70bcd26cb650336ba7fda))

## [1.1.0](https://github.com/vouxx/Moodify/compare/v1.0.0...v1.1.0) (2026-02-21)


### 기능 추가

* iOS/Android PWA 스플래시 스크린 추가 ([61e70bc](https://github.com/vouxx/Moodify/commit/61e70bcffd91b03b4924526373878078ffd23630))


### 버그 수정

* Like 버튼 Spotify API body 누락 수정 + 사이드바 카피라이트 추가 ([56404d7](https://github.com/vouxx/Moodify/commit/56404d73199b07d8abed5b38e10a3d27ea4e708b))


### 리팩토링

* WeeklyRecap 홈 → 무디 노트 페이지로 이동 ([0e183da](https://github.com/vouxx/Moodify/commit/0e183dac4da7297f785fe63750a93b5dadd33208))

## 1.0.0 (2026-02-21)


### 버그 수정

* 비로그인 UI 개선 — 로딩 분리 + 배너 위치 조정 + 인사/탭 비로그인 숨김 ([7ca997d](https://github.com/vouxx/Moodify/commit/7ca997df2657777edb3404982acf853806ecca99))
* 사이드바 플레이리스트 0곡 표시 버그 수정 + 소유자 필터링 ([2d67c2c](https://github.com/vouxx/Moodify/commit/2d67c2cfacd7a826aaefac2027d265e3198a82e1))
* 셔플/반복 설정 기기 간 동기화 (MongoDB 저장) ([58e08f9](https://github.com/vouxx/Moodify/commit/58e08f925182711a00d973a0731b7d45c2d49887))
* 온보딩 선택 체크 아이콘 색상 accent(흰색) → pink(로즈핑크)로 변경 ([24ccee0](https://github.com/vouxx/Moodify/commit/24ccee006b40a22f9fe1a1b59c98a63fdf05f267))
* 플레이리스트 API 캐시 개선 + 디버그 코드 제거 ([4c3b0ac](https://github.com/vouxx/Moodify/commit/4c3b0ace8d6de64488cd102d724b5785432dee50))


### 기능 추가

* 가사분석 + AI DJ + 음악일기 + 블렌드 + PWA + 디바이스 강화 + UI 통일 (Phase 23-29) ([1b6218b](https://github.com/vouxx/Moodify/commit/1b6218bf9dc16d9d5512d5d0d01ec822f26c077d))
* 게스트 모드 + 핀 영구저장 + 온보딩 스킵 + 로딩 최적화 ([5b0caf3](https://github.com/vouxx/Moodify/commit/5b0caf34deee037fc5dc4229b78c0942b1f8b66e))
* 모바일 UI + Moody 개인화 + For-You 확장 + 플레이리스트 분석 + Playwright E2E + 문서화 ([cac0d23](https://github.com/vouxx/Moodify/commit/cac0d23b082c539c066973c603189df8ba076b6c))
* 비로그인 시 Moody Pick/노트/일기 안내 화면 추가 ([875d3ee](https://github.com/vouxx/Moodify/commit/875d3ee712c2a648435cc67ad6c0708b938f8594))
* 직접 선택 모드 7카테고리 확장 (분위기/기분/상황/장르/국가/연대/템포) ([384b730](https://github.com/vouxx/Moodify/commit/384b7307011e648ac05f43c9a8e9ee18f876f022))
* Liquid Glass UI + API 최적화 + 코드 정리 + 플레이리스트 429 안정화 ([897d15e](https://github.com/vouxx/Moodify/commit/897d15ed4e46a5cb5b41c2d928e9907490c3ab46))
* Moodify v0.1.0-alpha — AI 무드 기반 음악 추천 스트리밍 사이트 ([97a8cc6](https://github.com/vouxx/Moodify/commit/97a8cc627bd00eb51633337bda1ad2f4f500167c))
* Moody AI 캐릭터 + 퀴즈 추천 + Gemini Flash 연동 ([239fe6a](https://github.com/vouxx/Moodify/commit/239fe6a59c47503331f5f8b19bb26178ecd49ebe))
* Phase 34-40 통합 구현 — 보안/캐시/쿨다운/마지막재생/하단바/추천강화/통계안내 ([041488d](https://github.com/vouxx/Moodify/commit/041488dced14c314d2c8e818450f93c4dad411b9))
* UI/UX 디자인 전면 개선 + Moody 로고 + PiP 리디자인 ([8ffb0af](https://github.com/vouxx/Moodify/commit/8ffb0af99004d7568c3d2ab97558ef3cd2d449dc))
