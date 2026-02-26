import { APP_VERSION } from "@/lib/version";
import {
  MdMusicNote, MdAutoAwesome, MdQuestionAnswer, MdTune, MdRoute,
  MdSearch, MdBarChart, MdGroup, MdPlaylistAdd, MdDarkMode,
  MdShare, MdEditNote, MdSmartToy, MdOfflineBolt, MdPerson,
  MdGraphicEq, MdDevices, MdBrush,
} from "react-icons/md";

const FEATURES = [
  { icon: MdAutoAwesome, label: "Moody 추천", desc: "시간, 날씨, 기분을 자동 감지해서 음악 추천" },
  { icon: MdQuestionAnswer, label: "물어보기", desc: "Moody가 질문 몇 개로 딱 맞는 음악 탐색" },
  { icon: MdTune, label: "직접 선택", desc: "무드, 장르, 연대, 템포 조합 추천" },
  { icon: MdRoute, label: "무드 여행", desc: "출발 무드에서 도착 무드까지 자연스러운 플레이리스트" },
  { icon: MdSmartToy, label: "채팅 모드", desc: "자연어로 Moody에게 말하면 AI가 무드 분석 후 추천" },
  { icon: MdPerson, label: "나를 위한 추천", desc: "최근 재생, 장르, 무드 히스토리 기반 개인화 추천" },
  { icon: MdSearch, label: "검색", desc: "트랙, 아티스트, 앨범, 플레이리스트 통합 검색" },
  { icon: MdBarChart, label: "취향 리포트", desc: "장르 분포, 무드 프로필, 리스닝 패턴, 뱃지" },
  { icon: MdEditNote, label: "음악 일기", desc: "캘린더 기반 무드 기록 + 메모 (Moody 노트)" },
  { icon: MdPlaylistAdd, label: "플레이리스트", desc: "생성, 편집, 분석, AI 코멘트, 트랙 추천" },
  { icon: MdGroup, label: "같이 듣기", desc: "리스닝 룸 생성 + 코드 공유로 실시간 동기화" },
  { icon: MdBrush, label: "취향 블렌드", desc: "친구와 음악 취향 비교 + 호환성 점수" },
  { icon: MdGraphicEq, label: "AI DJ / 비주얼라이저", desc: "자동 큐 채우기 + 전체화면 비주얼라이저" },
  { icon: MdDarkMode, label: "다크/라이트 테마", desc: "CSS 변수 기반 테마 전환" },
  { icon: MdShare, label: "공유", desc: "Web Share API + 클립보드 복사" },
  { icon: MdDevices, label: "디바이스 패널", desc: "활성 기기 강조 + 볼륨 슬라이더" },
  { icon: MdOfflineBolt, label: "PWA / 오프라인", desc: "홈 화면 설치 + 오프라인 폴백 지원" },
];

const TECH_STACK = [
  { label: "Framework", value: "Next.js 16 (Turbopack) + React 19" },
  { label: "Styling", value: "Tailwind CSS v4" },
  { label: "Language", value: "TypeScript 5" },
  { label: "Auth", value: "NextAuth v4 (Spotify OAuth)" },
  { label: "DB", value: "MongoDB" },
  { label: "Music API", value: "Spotify Web API" },
  { label: "Weather", value: "OpenWeatherMap API" },
  { label: "AI", value: "Google Gemini 2.0 Flash" },
  { label: "Test", value: "Playwright (E2E)" },
];

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto py-8 px-2 space-y-10">
      {/* 헤더 */}
      <div className="flex flex-col items-center">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/15 mb-4">
          <MdMusicNote size={32} className="text-accent" />
        </div>
        <h1 className="text-2xl font-bold">Moodify</h1>
        <p className="text-sm text-lightgray mt-1">Feel the Music</p>
        <span className="text-xs text-lightgray/50 mt-2">v{APP_VERSION}</span>
      </div>

      {/* 소개 */}
      <section>
        <p className="text-sm text-lightgray leading-relaxed">
          Moodify는 시간대, 날씨, 기분을 분석해 맞춤 음악을 추천하는 Moody AI 캐릭터 기반 스트리밍 서비스예요.
          대화, 퀴즈, 자동 감지, 직접 선택 등 다양한 방식으로 지금 이 순간에 어울리는 음악을 찾아줍니다.
        </p>
      </section>

      {/* 기능 */}
      <section>
        <h2 className="text-lg font-semibold mb-4">기능</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FEATURES.map((f) => (
            <div
              key={f.label}
              className="flex items-start gap-3 p-3 rounded-xl bg-lineblack"
            >
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 flex-shrink-0 mt-0.5">
                <f.icon size={18} className="text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium">{f.label}</p>
                <p className="text-xs text-lightgray mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 기술 스택 */}
      <section>
        <h2 className="text-lg font-semibold mb-4">기술 스택</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {TECH_STACK.map((t) => (
            <div key={t.label} className="flex items-baseline gap-2 px-3 py-2 rounded-lg bg-lineblack">
              <span className="text-xs text-lightgray flex-shrink-0 w-16">{t.label}</span>
              <span className="text-sm">{t.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 데이터 소스 */}
      <section>
        <h2 className="text-lg font-semibold mb-4">데이터 소스</h2>
        <div className="space-y-1.5 text-sm text-lightgray">
          <p><span className="text-white font-medium">Spotify Web API</span> — 트랙, 아티스트, 앨범, 검색, 재생, 플레이리스트</p>
          <p><span className="text-white font-medium">OpenWeatherMap</span> — 현재 위치 기반 날씨 감지</p>
          <p><span className="text-white font-medium">Google Gemini</span> — 퀴즈 무드 분석, 채팅 무드 추출, 가사 분석</p>
          <p><span className="text-white font-medium">MongoDB</span> — 유저 설정, 무드 히스토리, 일기, 리스닝 룸, 블렌드</p>
        </div>
      </section>

      {/* 크레딧 */}
      <div className="text-center text-xs text-lightgray/50 space-y-1 pt-4 border-t border-white/5">
        <p>Powered by Spotify & Google Gemini</p>
        <p>Made by zei</p>
      </div>
    </div>
  );
}
