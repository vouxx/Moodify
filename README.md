# Moodify

> AI 무드 기반 음악 추천 스트리밍 사이트

**v0.1.0-alpha** — 개발 중

## 주요 기능

- **AI 무드 추천** — 시간대 + 날씨 자동 분석, 분위기/기분 기반 음악 추천
- **나를 위한 추천** — 최근 재생, 장르 분석 기반 맞춤 추천
- **검색** — 트랙/아티스트/앨범/플레이리스트 통합 검색
- **재생 통계** — 탑 트랙, 아티스트, 장르 분포 대시보드
- **플레이리스트 관리** — 생성, 편집, 트랙 추가/제거
- **같이 듣기** — 리스닝 룸 생성/참여, 실시간 동기화
- **공유** — 트랙/플레이리스트 링크 공유
- **다크/라이트 테마**
- **크로스페이드** — 트랙 전환 시 볼륨 페이드
- **비주얼라이저** — 전체 화면 오디오 시각화

## Tech Stack

- Next.js 16 (Turbopack) + React 19
- TypeScript 5
- Tailwind CSS v4
- NextAuth v4 (Spotify OAuth)
- MongoDB
- Spotify Web API + OpenWeatherMap API

## 시작하기

### 환경변수

`.env` 파일에 다음 값을 설정하세요:

```
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://127.0.0.1:3000
OPENWEATHERMAP_API_KEY=
MONGODB_URI=
```

### 실행

```bash
npm install
npx next dev --port 3000 --hostname 127.0.0.1
```

http://127.0.0.1:3000 에서 접속

> `localhost` 대신 `127.0.0.1`을 사용해야 합니다. Spotify가 localhost redirect URI를 차단합니다.

## 라이선스

Private
