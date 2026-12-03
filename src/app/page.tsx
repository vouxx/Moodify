"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import TrackList from "@/components/recommend/TrackList";
import dynamic from "next/dynamic";
const MoodSelector = dynamic(() => import("@/components/recommend/MoodSelector"));
const FeelingSelector = dynamic(() => import("@/components/recommend/FeelingSelector"));
const SituationSelector = dynamic(() => import("@/components/recommend/SituationSelector"));
const GenreSelector = dynamic(() => import("@/components/recommend/GenreSelector"));
const RegionSelector = dynamic(() => import("@/components/recommend/RegionSelector"));
const DecadeSelector = dynamic(() => import("@/components/recommend/DecadeSelector"));
const TempoSelector = dynamic(() => import("@/components/recommend/TempoSelector"));
const MoodyQuiz = dynamic(() => import("@/components/recommend/MoodyQuiz"));
import { usePlayer } from "@/lib/playerContext";
import { MOOD_MAP, type Mood, type Feeling, type Situation, type Genre, type Region, type Decade, type Tempo } from "@/lib/recommend";
import type { WeatherData } from "@/lib/weather";
import type { SpotifyTrack } from "@/lib/spotify";
import SaveAsPlaylistButton from "@/components/playlist/SaveAsPlaylistButton";
const MoodyOnboarding = dynamic(() => import("@/components/recommend/MoodyOnboarding"));
import { detectAutoMood } from "@/lib/autoMood";
import { MdAutoAwesome, MdTune, MdArrowForward, MdQuestionAnswer, MdSend, MdArrowBack, MdBookmark, MdRoute } from "react-icons/md";
const MoodyPreferences = dynamic(() => import("@/components/recommend/MoodyPreferences"));
import MoodyAvatar from "@/components/common/MoodyAvatar";
import MoodyMessage from "@/components/common/MoodyMessage";
import { getHomeGreeting, getMoodFlowComment, getMoodFlowReadyComment } from "@/lib/moodyVoice";
import type { MoodyProfile } from "@/types/user";
import { fetchPreferences, invalidatePreferences } from "@/lib/prefetch";
import { readCache } from "@/lib/clientCache";
import type { ForYouCore } from "@/types/forYou";

const ONBOARDING_KEY = "moodify_onboarding_done";

export default function Home() {
  const { data: session, status } = useSession();
  const { playTrack } = usePlayer();
  const [mood, setMood] = useState<Mood | null>(null);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [situation, setSituation] = useState<Situation | null>(null);
  const [genre, setGenre] = useState<Genre | null>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [decade, setDecade] = useState<Decade | null>(null);
  const [tempo, setTempo] = useState<Tempo | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  // 초기 화면(home)은 이 값을 렌더하지 않으므로 지연 초기화해도 하이드레이션에 영향 없음
  const [weatherLoading, setWeatherLoading] = useState(
    () => typeof navigator !== "undefined" && !!navigator.geolocation
  );
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [tracksLoading, setTracksLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"home" | "auto" | "manual" | "quiz" | "chat" | "preferences" | "flow">("home");
  const [flowStartMood, setFlowStartMood] = useState<Mood | null>(null);
  const [flowEndMood, setFlowEndMood] = useState<Mood | null>(null);
  const [autoReason, setAutoReason] = useState("");
  const [quizComment, setQuizComment] = useState("");
  const [quizGenres, setQuizGenres] = useState<string[]>([]);
  // 모드를 벗어난 뒤 늦게 도착한 응답이 다른 모드의 결과를 덮어쓰지 않도록 요청 세대를 추적
  const requestIdRef = useRef(0);
  const [chatInput, setChatInput] = useState("");
  const [moodyComment, setMoodyComment] = useState("");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [nickname, setNickname] = useState<string | undefined>();

  // for-you 프리페치 (30분 이내 캐시 있으면 스킵)
  useEffect(() => {
    if (!session?.accessToken) return;
    const TTL = 30 * 60 * 1000;
    const timer = setTimeout(() => {
      if (!readCache("fy_core", TTL)) fetch("/api/for-you/core").catch(() => {});
      if (!readCache("fy_sections", TTL)) fetch("/api/for-you/sections").catch(() => {});
      if (!readCache("fy_artists", TTL)) fetch("/api/for-you/artists").catch(() => {});
    }, 1000);
    return () => clearTimeout(timer);
  }, [session?.accessToken]);

  // 온보딩 체크 (로그인 유저만)
  useEffect(() => {
    if (!session || onboardingChecked) return;

    // localStorage에 완료 기록이 있으면 스킵 (빠른 체크)
    if (localStorage.getItem(ONBOARDING_KEY) === "true") {
      setOnboardingChecked(true);
      // 닉네임만 서버에서 가져오기
      fetchPreferences()
        .then((data: any) => {
          setNickname(data?.preferences?.moodyProfile?.nickname || undefined);
        })
        .catch(() => {});
      return;
    }

    // 서버에서 확인
    fetchPreferences()
      .then((data: any) => {
        // data가 null이면 조회 실패(서버/DB 장애) — 저장 여부를 알 수 없으므로 온보딩을 띄우지 않는다
        if (!data) {
          setOnboardingChecked(true);
          return;
        }
        if (!data?.preferences?.moodyProfile?.onboardingDone) {
          setShowOnboarding(true);
        } else {
          // 서버에 완료 기록 있으면 localStorage에도 저장
          localStorage.setItem(ONBOARDING_KEY, "true");
        }
        setNickname(data?.preferences?.moodyProfile?.nickname || undefined);
        setOnboardingChecked(true);
      })
      .catch(() => setOnboardingChecked(true));
  }, [session, onboardingChecked]);

  const handleOnboardingComplete = async (profile: MoodyProfile) => {
    setShowOnboarding(false);
    // localStorage에 즉시 저장 (새로고침해도 다시 안 물어봄)
    localStorage.setItem(ONBOARDING_KEY, "true");
    if (profile.nickname) {
      setNickname(profile.nickname);
      // UserMenu에 닉네임 즉시 반영
      window.dispatchEvent(new CustomEvent("nickname-updated", { detail: profile.nickname }));
    }

    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moodyProfile: profile }),
      });
      if (res.ok) invalidatePreferences();
    } catch {
      // localStorage에 이미 저장했으므로 서버 실패해도 다시 묻지 않음
    }
  };

  // 날씨 자동 감지
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `/api/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
          );
          if (res.ok) {
            setWeather(await res.json());
          }
        } catch {
          // 날씨 실패해도 계속 진행
        } finally {
          setWeatherLoading(false);
        }
      },
      () => setWeatherLoading(false),
      { timeout: 10000 }
    );
  }, []);

  // 자동 모드: 날씨 로드되면 자동으로 무드 감지 + 추천
  useEffect(() => {
    if (mode !== "auto" || weatherLoading || !session) return;

    const result = detectAutoMood({
      hour: new Date().getHours(),
      weather: weather?.condition,
    });
    setMood(result.mood);
    setFeeling(result.feeling);
    setAutoReason(result.reason);
  }, [mode, weatherLoading, weather, session]);

  // 추천 성공 시 무드 히스토리 저장 (fire-and-forget)
  const saveMoodHistory = useCallback((currentMode: string, currentMood: string | null, currentFeeling: string | null, trackCount: number) => {
    if (!currentMood || !currentFeeling) return;
    fetch("/api/mood-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mood: currentMood,
        feeling: currentFeeling,
        situation: situation || undefined,
        mode: currentMode,
        trackCount,
        weather: weather?.condition,
      }),
    }).catch(() => {});
  }, [situation, weather]);

  const fetchRecommendations = useCallback(async (
    refresh = false,
    // setMood/setFeeling 직후에는 state가 아직 반영되지 않으므로 호출부에서 값을 직접 넘길 수 있다
    override?: { mood: Mood; feeling: Feeling; genres?: string[] },
  ) => {
    if (!session) return;
    const reqMood = override?.mood ?? mood;
    const reqFeeling = override?.feeling ?? feeling;
    const reqGenres = override?.genres ?? (mode === "quiz" ? quizGenres : []);
    if (!reqMood && !reqFeeling && !weather && !situation && !genre && !region && !decade && !tempo) return;

    const reqId = ++requestIdRef.current;
    setTracksLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (reqMood) params.set("mood", reqMood);
      if (reqFeeling) params.set("feeling", reqFeeling);
      if (reqGenres.length > 0) params.set("genres", reqGenres.join(","));
      if (weather) params.set("weather", weather.condition);
      if (situation) params.set("situation", situation);
      if (genre) params.set("genre", genre);
      if (region) params.set("region", region);
      if (decade) params.set("decade", decade);
      if (tempo) params.set("tempo", tempo);
      if (refresh) params.set("refresh", Date.now().toString());

      const res = await fetch(`/api/recommendations?${params}`);
      if (reqId !== requestIdRef.current) return;

      if (res.status === 401) {
        setError("세션이 만료되었습니다. 다시 로그인해주세요.");
        return;
      }

      if (!res.ok) {
        setError("추천을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
        return;
      }

      const data = await res.json();
      if (reqId !== requestIdRef.current) return;

      if (!data.tracks || data.tracks.length === 0) {
        setError("조건에 맞는 트랙을 찾지 못했습니다. 다른 조건을 선택해보세요.");
        return;
      }

      setTracks(data.tracks);
      saveMoodHistory(mode, reqMood, reqFeeling, data.tracks.length);
    } catch {
      if (reqId === requestIdRef.current) setError("네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.");
    } finally {
      if (reqId === requestIdRef.current) setTracksLoading(false);
    }
  }, [session, mood, feeling, quizGenres, weather, situation, genre, region, decade, tempo, mode, saveMoodHistory]);

  // mood/feeling 설정되면 추천 fetch
  useEffect(() => {
    if (mode === "auto" && mood && feeling && session && !tracksLoading && tracks.length === 0) {
      fetchRecommendations();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, feeling, session, mode]);

  /** 진행 중인 추천 요청을 무효화 (모드 전환 시) */
  const cancelPendingRequest = () => {
    requestIdRef.current++;
    setTracksLoading(false);
  };

  const goHome = () => {
    cancelPendingRequest();
    setMode("home");
    setMood(null);
    setFeeling(null);
    setSituation(null);
    setGenre(null);
    setRegion(null);
    setDecade(null);
    setTempo(null);
    setTracks([]);
    setError(null);
    setAutoReason("");
    setQuizComment("");
    setMoodyComment("");
    setChatInput("");
  };

  /** 로그인 필요 기능 → Spotify 로그인 유도 */
  const requireAuth = useCallback(() => {
    if (!session) {
      signIn("spotify", { callbackUrl: "/" });
      return true;
    }
    return false;
  }, [session]);

  const switchToAuto = () => {
    if (requireAuth()) return;
    cancelPendingRequest();
    setMode("auto");
    setTracks([]);
    setError(null);
    setQuizComment("");
    setMoodyComment("");
  };

  const switchToQuiz = () => {
    if (requireAuth()) return;
    cancelPendingRequest();
    setMode("quiz");
    setMood(null);
    setFeeling(null);
    setQuizGenres([]);
    setTracks([]);
    setError(null);
    setAutoReason("");
    setQuizComment("");
    setMoodyComment("");
    setFlowStartMood(null);
    setFlowEndMood(null);
  };

  const switchToManual = () => {
    if (requireAuth()) return;
    cancelPendingRequest();
    setMode("manual");
    setMood(null);
    setFeeling(null);
    setSituation(null);
    setGenre(null);
    setRegion(null);
    setDecade(null);
    setTempo(null);
    setTracks([]);
    setError(null);
    setAutoReason("");
    setQuizComment("");
    setMoodyComment("");
  };

  /** 무드 플로우 큐 fetch */
  const fetchMoodFlow = async (start: Mood, end: Mood) => {
    const reqId = ++requestIdRef.current;
    setTracksLoading(true);
    setError(null);
    setTracks([]);
    try {
      const res = await fetch(`/api/mood-flow?start=${start}&end=${end}`);
      if (!res.ok) throw new Error("무드 플로우 생성 실패");
      const data = await res.json();
      if (reqId !== requestIdRef.current) return;
      setTracks(data.tracks ?? []);
    } catch {
      if (reqId === requestIdRef.current) setError("무드 플로우를 만들지 못했어. 다시 시도해볼까?");
    } finally {
      if (reqId === requestIdRef.current) setTracksLoading(false);
    }
  };

  /** Gemini 분석 → 추천 fetch 공통 로직 */
  const analyzeAndRecommend = async (message: string) => {
    const reqId = ++requestIdRef.current;
    const isStale = () => reqId !== requestIdRef.current;
    setMode("chat");
    setTracksLoading(true);
    setError(null);
    setTracks([]);

    try {
      // 캐시된 플레이리스트 프로필을 Gemini에 전달
      const fyCore = readCache<ForYouCore>("fy_core");
      const playlistContext = fyCore?.playlistProfile ?? null;

      const analyzeRes = await fetch("/api/moody-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, playlistContext }),
      });

      let analyzedMood: Mood = "calm";
      let analyzedFeeling: Feeling = "relaxed";
      let analyzedGenres: string[] = [];
      if (isStale()) return;

      if (analyzeRes.ok) {
        const result = await analyzeRes.json();
        if (isStale()) return;
        analyzedMood = result.mood;
        analyzedFeeling = result.feeling;
        analyzedGenres = result.genres ?? [];
        setMoodyComment(result.comment || "");
      }

      setMood(analyzedMood);
      setFeeling(analyzedFeeling);

      const params = new URLSearchParams();
      params.set("mood", analyzedMood);
      params.set("feeling", analyzedFeeling);
      if (analyzedGenres.length > 0) params.set("genres", analyzedGenres.join(","));
      if (weather) params.set("weather", weather.condition);
      params.set("refresh", Date.now().toString());

      const res = await fetch(`/api/recommendations?${params}`);
      const data = await res.json();
      if (isStale()) return;

      if (res.status === 429) {
        setError("잠시 요청이 많았어요. 다시 시도하는 중...");
        await new Promise((r) => setTimeout(r, 5000));
        if (isStale()) return;
        const retry = await fetch(`/api/recommendations?${params}`);
        const retryData = await retry.json();
        if (isStale()) return;
        if (retryData.tracks?.length > 0) {
          setTracks(retryData.tracks);
          setError(null);
          saveMoodHistory("chat", analyzedMood, analyzedFeeling, retryData.tracks.length);
          return;
        }
        setError("Spotify 요청 제한에 걸렸어요. 잠시 후 다시 시도해주세요.");
        return;
      }

      if (!res.ok) {
        setError("추천을 불러오지 못했습니다.");
        return;
      }

      if (!data.tracks || data.tracks.length === 0) {
        setError("조건에 맞는 트랙을 찾지 못했습니다.");
        return;
      }

      setTracks(data.tracks);
      saveMoodHistory("chat", analyzedMood, analyzedFeeling, data.tracks.length);
    } catch {
      if (!isStale()) setError("네트워크 오류가 발생했습니다.");
    } finally {
      if (!isStale()) setTracksLoading(false);
    }
  };

  const handleChatSubmit = () => {
    if (!chatInput.trim() || tracksLoading) return;
    if (requireAuth()) return;
    analyzeAndRecommend(chatInput.trim());
  };

  const hasSelection = mood || feeling || weather || situation || genre || region || decade || tempo;

  // 세션 로딩 중 (서버 세션이 전달되므로 거의 발생하지 않음, AppGate에서 처리)
  if (status === "loading") return null;

  // 온보딩 (로그인 유저만)
  if (session && showOnboarding) {
    return (
      <div className="py-8">
        <MoodyOnboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  // 홈 화면 (ChatGPT/Gemini 스타일)
  if (mode === "home") {
    return (
      <div className="flex flex-col items-center h-full px-4 gap-6">
        {/* 메인 콘텐츠 - 세로 가운데 */}
        <div className="flex flex-col items-center my-auto">
          <MoodyAvatar size="xl" />

          <h1 className="text-2xl sm:text-3xl font-bold text-center mt-8">
            {getHomeGreeting(nickname)}
          </h1>
          <p className="text-sm text-lightgray text-center mt-2 mb-8">
            Moody가 딱 맞는 음악을 골라줄게
          </p>

          {/* 액션 버튼들 */}
          <div className="flex flex-wrap justify-center gap-2.5">
          <button
            onClick={switchToAuto}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
          >
            <MdAutoAwesome size={16} />
            Moody 추천
          </button>
          <button
            onClick={switchToQuiz}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
          >
            <MdQuestionAnswer size={16} />
            물어보기
          </button>
          <button
            onClick={switchToManual}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
          >
            <MdTune size={16} />
            직접 선택
          </button>
          <button
            onClick={() => { if (!requireAuth()) { cancelPendingRequest(); setMode("preferences"); } }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
          >
            <MdBookmark size={16} />
            알려주기
          </button>
          <button
            onClick={() => { if (!requireAuth()) { cancelPendingRequest(); setMode("flow"); setFlowStartMood(null); setFlowEndMood(null); setTracks([]); setError(null); } }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
          >
            <MdRoute size={16} />
            무드 여행
          </button>
          </div>
        </div>

        {/* 비로그인 안내 */}
        {!session && (
          <div className="w-full max-w-xl p-3 rounded-xl bg-pink/10 border border-pink/20 text-sm text-center">
            <span className="text-lightgray">음악 추천을 받으려면 </span>
            <button
              onClick={() => signIn("spotify", { callbackUrl: "/" })}
              className="text-pink font-semibold hover:underline"
            >
              Spotify 로그인
            </button>
            <span className="text-lightgray">이 필요해요</span>
          </div>
        )}

        {/* 입력창 */}
        <div className="w-full max-w-xl mb-4">
          <div className="flex items-center gap-2 bg-lineblack rounded-full px-5 py-3 border border-border focus-within:border-accent/30 transition-colors">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleChatSubmit()}
              placeholder="Moody에게 말해봐..."
              className="flex-1 bg-transparent text-sm text-white placeholder-lightgray/50 outline-none"
            />
            <button
              onClick={handleChatSubmit}
              disabled={!chatInput.trim()}
              aria-label="Moody에게 보내기"
              className={`p-1.5 rounded-full transition-all ${
                chatInput.trim()
                  ? "text-accent hover:bg-accent/10"
                  : "text-lightgray/30"
              }`}
            >
              <MdSend size={18} />
            </button>
          </div>
        </div>

        {/* 나를 위한 추천 바로가기 */}
        <Link
          href="/for-you"
          onClick={(e) => { if (!session) { e.preventDefault(); signIn("spotify", { callbackUrl: "/for-you" }); } }}
          className="w-full max-w-xl flex items-center justify-between p-4 rounded-xl bg-lineblack hover:bg-border transition-colors group border border-transparent hover:border-accent/10 mb-4"
        >
          <div>
            <p className="font-semibold text-sm">나를 위한 추천</p>
            <p className="text-xs text-lightgray">최근 재생, 좋아하는 장르 기반 맞춤 추천</p>
          </div>
          <MdArrowForward size={20} className="text-lightgray group-hover:text-accent-hover transition-colors" />
        </Link>
      </div>
    );
  }

  // 모드별 콘텐츠
  return (
    <div className="pb-4">
      {/* 뒤로가기 */}
      <button
        onClick={goHome}
        className="flex items-center gap-1 text-sm text-lightgray hover:text-white mb-4 transition-colors"
      >
        <MdArrowBack size={16} />
        돌아가기
      </button>

      {/* Moody 헤더 (preferences 모드는 채팅 UI에 Moody가 있으므로 제외) */}
      {mode !== "preferences" && mode !== "flow" && (() => {
        const msg =
          mode === "auto" ? "이런 음악 어때?" :
          mode === "quiz" && tracks.length === 0 && !quizComment ? "몇 가지만 물어볼게!" :
          mode === "quiz" && quizComment ? quizComment :
          mode === "manual" ? "직접 골라봐!" :
          mode === "chat" && moodyComment ? moodyComment :
          "골라보는 중...";
        const sub =
          mode === "auto" ? (autoReason || "분위기에 맞는 음악을 골라줄게") :
          mode === "quiz" && !quizComment ? "금방 끝나!" :
          mode === "quiz" ? "Moody가 골라본 음악이야" :
          mode === "manual" ? "분위기와 기분을 선택해봐" :
          "Moody가 골라본 음악이야";
        return <MoodyMessage message={msg} sub={sub} size="lg" className="mb-6 md:mb-8" />;
      })()}

      {/* 무드 플로우 모드 */}
      {mode === "flow" && (
        <div className="space-y-6">
          <MoodyMessage
            message={
              flowStartMood && flowEndMood && tracks.length > 0
                ? getMoodFlowReadyComment(
                    MOOD_MAP[flowStartMood].label,
                    MOOD_MAP[flowEndMood].label,
                    tracks.length
                  )
                : flowStartMood && flowEndMood
                ? getMoodFlowComment(MOOD_MAP[flowStartMood].label, MOOD_MAP[flowEndMood].label)
                : "출발 무드와 도착 무드를 골라봐!"
            }
            sub={!flowStartMood ? "어떤 분위기에서 시작할까?" : !flowEndMood ? "어디로 도착하고 싶어?" : ""}
            size="lg"
            className="mb-2"
          />

          {/* 프리셋 */}
          {!flowStartMood && (
            <div className="space-y-2">
              <p className="text-[10px] text-lightgray uppercase tracking-wider font-medium">프리셋</p>
              <div className="flex flex-wrap gap-2">
                {([
                  { start: "energetic" as Mood, end: "calm" as Mood, label: "에너지 충전 → 릴랙스" },
                  { start: "calm" as Mood, end: "energetic" as Mood, label: "차분한 아침 → 신나는 오후" },
                  { start: "groovy" as Mood, end: "dreamy" as Mood, label: "그루비 → 몽환적" },
                ]).map((preset) => (
                  <button
                    key={`${preset.start}-${preset.end}`}
                    onClick={() => {
                      setFlowStartMood(preset.start);
                      setFlowEndMood(preset.end);
                      fetchMoodFlow(preset.start, preset.end);
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-medium bg-lineblack text-lightgray hover:bg-border hover:text-white transition-all"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 출발 무드 선택 */}
          {tracks.length === 0 && !tracksLoading && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-lightgray mb-2 font-medium">
                  {flowStartMood ? `출발: ${MOOD_MAP[flowStartMood].label}` : "출발 무드"}
                </p>
                <MoodSelector selected={flowStartMood} onSelect={(m) => { setFlowStartMood(m); if (m && flowEndMood) fetchMoodFlow(m, flowEndMood); }} />
              </div>

              {flowStartMood && (
                <div>
                  <p className="text-xs text-lightgray mb-2 font-medium">
                    {flowEndMood ? `도착: ${MOOD_MAP[flowEndMood].label}` : "도착 무드"}
                  </p>
                  <MoodSelector selected={flowEndMood} onSelect={(m) => { setFlowEndMood(m); if (flowStartMood && m) fetchMoodFlow(flowStartMood, m); }} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 환경설정 모드 */}
      {mode === "preferences" && (
        <MoodyPreferences
          onRecommend={(context) => {
            setChatInput(context);
            analyzeAndRecommend(context);
          }}
        />
      )}

      {/* 퀴즈 모드 */}
      {mode === "quiz" && tracks.length === 0 && (
        <MoodyQuiz
          loading={tracksLoading}
          onComplete={(result) => {
            setMood(result.mood);
            setFeeling(result.feeling);
            setQuizComment(result.comment);
            setQuizGenres(result.genres ?? []);
            fetchRecommendations(false, { mood: result.mood, feeling: result.feeling, genres: result.genres ?? [] });
          }}
        />
      )}

      {/* 수동 모드: 선택기 */}
      {mode === "manual" && (
        <div className="space-y-5 md:space-y-6 mb-6">
          <MoodSelector selected={mood} onSelect={setMood} />
          <FeelingSelector selected={feeling} onSelect={setFeeling} />
          <SituationSelector selected={situation} onSelect={setSituation} />
          <GenreSelector selected={genre} onSelect={setGenre} />
          <RegionSelector selected={region} onSelect={setRegion} />
          <DecadeSelector selected={decade} onSelect={setDecade} />
          <TempoSelector selected={tempo} onSelect={setTempo} />

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchRecommendations()}
              disabled={!hasSelection || tracksLoading}
              className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
                hasSelection && !tracksLoading
                  ? "bg-accent text-white hover:bg-accent-hover hover:scale-105 active:scale-95 shadow-lg shadow-black/5"
                  : "bg-lineblack text-lightgray cursor-not-allowed"
              }`}
            >
              {tracksLoading ? "추천받는 중..." : "추천받기"}
            </button>

            {(mood || feeling || situation || genre || region || decade || tempo) && (
              <button
                onClick={() => {
                  setMood(null);
                  setFeeling(null);
                  setSituation(null);
                  setGenre(null);
                  setRegion(null);
                  setDecade(null);
                  setTempo(null);
                  setTracks([]);
                  setError(null);
                }}
                className="px-4 py-3 rounded-full text-sm text-lightgray hover:text-white transition-colors"
              >
                초기화
              </button>
            )}
          </div>
        </div>
      )}

      {/* 자동/퀴즈/채팅 모드: 다른 추천 받기 버튼 */}
      {(mode === "auto" || mode === "quiz" || mode === "chat") && tracks.length > 0 && !tracksLoading && (
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => { setTracks([]); fetchRecommendations(true); }}
            className="px-4 py-2 rounded-full text-sm text-lightgray hover:text-white border border-border hover:border-accent/30 transition-all"
          >
            다른 추천 받기
          </button>
          {mode === "quiz" && (
            <button
              onClick={switchToQuiz}
              className="px-4 py-2 rounded-full text-sm text-lightgray hover:text-white border border-border hover:border-accent/30 transition-all"
            >
              다시 물어보기
            </button>
          )}
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
          {mode === "auto" && !tracksLoading && (
            <button
              onClick={() => fetchRecommendations(true)}
              className="ml-3 underline hover:text-red-300 transition-colors"
            >
              다시 시도
            </button>
          )}
        </div>
      )}

      {/* 플레이리스트 저장 */}
      {tracks.length > 0 && !tracksLoading && (
        <div className="mb-2">
          <SaveAsPlaylistButton tracks={tracks} />
        </div>
      )}

      {/* 추천 트랙 목록 */}
      <TrackList
        tracks={tracks}
        loading={tracksLoading || (mode === "auto" && weatherLoading)}
        onPlay={(track) => playTrack(track, tracks)}
      />
    </div>
  );
}
