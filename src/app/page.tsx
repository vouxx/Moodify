"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import MoodSelector from "@/components/recommend/MoodSelector";
import FeelingSelector from "@/components/recommend/FeelingSelector";
import TrackList from "@/components/recommend/TrackList";
import MoodyQuiz from "@/components/recommend/MoodyQuiz";
import { usePlayer } from "@/lib/playerContext";
import type { Mood, Feeling } from "@/lib/recommend";
import type { WeatherData } from "@/lib/weather";
import type { SpotifyTrack } from "@/lib/spotify";
import SaveAsPlaylistButton from "@/components/playlist/SaveAsPlaylistButton";
import MoodyOnboarding from "@/components/recommend/MoodyOnboarding";
import { detectAutoMood } from "@/lib/autoMood";
import { MdAutoAwesome, MdTune, MdArrowForward, MdQuestionAnswer } from "react-icons/md";
import MoodyAvatar from "@/components/common/MoodyAvatar";
import type { MoodyProfile } from "@/types/user";

export default function Home() {
  const { data: session, status } = useSession();
  const { playTrack } = usePlayer();
  const [mood, setMood] = useState<Mood | null>(null);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [tracksLoading, setTracksLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"auto" | "manual" | "quiz">("auto");
  const [autoReason, setAutoReason] = useState("");
  const [quizComment, setQuizComment] = useState("");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  // 온보딩 체크
  useEffect(() => {
    if (!session || onboardingChecked) return;
    fetch("/api/user/preferences")
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (!data?.preferences?.moodyProfile?.onboardingDone) {
          setShowOnboarding(true);
        }
        setOnboardingChecked(true);
      })
      .catch(() => setOnboardingChecked(true));
  }, [session, onboardingChecked]);

  const handleOnboardingComplete = async (profile: MoodyProfile) => {
    setShowOnboarding(false);
    try {
      await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moodyProfile: profile }),
      });
    } catch {}
  };

  // 날씨 자동 감지
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setWeatherLoading(false);
      return;
    }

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

  // mood/feeling 설정되면 추천 fetch
  useEffect(() => {
    if (mode === "auto" && mood && feeling && session && !tracksLoading && tracks.length === 0) {
      fetchRecommendations();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, feeling, session, mode]);

  const fetchRecommendations = useCallback(async () => {
    if (!session) return;
    if (!mood && !feeling && !weather) return;

    setTracksLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (mood) params.set("mood", mood);
      if (feeling) params.set("feeling", feeling);
      if (weather) params.set("weather", weather.condition);

      const res = await fetch(`/api/recommendations?${params}`);

      if (res.status === 401) {
        setError("세션이 만료되었습니다. 다시 로그인해주세요.");
        return;
      }

      if (!res.ok) {
        setError("추천을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
        return;
      }

      const data = await res.json();

      if (!data.tracks || data.tracks.length === 0) {
        setError("조건에 맞는 트랙을 찾지 못했습니다. 다른 조건을 선택해보세요.");
        return;
      }

      setTracks(data.tracks);
    } catch {
      setError("네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.");
    } finally {
      setTracksLoading(false);
    }
  }, [session, mood, feeling, weather]);

  const switchToManual = () => {
    setMode("manual");
    setMood(null);
    setFeeling(null);
    setTracks([]);
    setError(null);
    setAutoReason("");
    setQuizComment("");
  };

  const switchToAuto = () => {
    setMode("auto");
    setTracks([]);
    setError(null);
    setQuizComment("");
  };

  const switchToQuiz = () => {
    setMode("quiz");
    setMood(null);
    setFeeling(null);
    setTracks([]);
    setError(null);
    setAutoReason("");
    setQuizComment("");
  };

  const hasSelection = mood || feeling || weather;

  // 세션 로딩 중
  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mb-4" />
        <p className="text-lightgray text-sm">로딩 중...</p>
      </div>
    );
  }

  // 미로그인
  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <MoodyAvatar size="xl" className="mb-8" />
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">Moodify</h1>
        <p className="text-lightgray mb-1">
          안녕, 나는 <span className="text-pink font-semibold">Moody</span>야
        </p>
        <p className="text-lightgray mb-6">
          너의 분위기에 딱 맞는 음악을 골라줄게
        </p>
        <p className="text-sm text-lightgray/60">
          오른쪽 상단에서 로그인해주세요
        </p>
      </div>
    );
  }

  // 온보딩
  if (showOnboarding) {
    return (
      <div className="py-8">
        <MoodyOnboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  return (
    <div className="pb-4">
      {/* 히어로 섹션 */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">
              {mode === "auto" && "Moody가 골라준 음악"}
              {mode === "manual" && "직접 고르기"}
              {mode === "quiz" && "Moody에게 물어보기"}
            </h1>
            {mode === "auto" && autoReason && (
              <p className="text-sm text-lightgray">{autoReason}</p>
            )}
            {mode === "manual" && (
              <p className="text-sm text-lightgray">분위기와 기분을 선택해보세요</p>
            )}
            {mode === "quiz" && !quizComment && tracks.length === 0 && (
              <p className="text-sm text-lightgray">몇 가지만 물어볼게, 금방 끝나!</p>
            )}
            {mode === "quiz" && quizComment && (
              <p className="text-sm text-lightgray">{quizComment}</p>
            )}
          </div>
        </div>

        {/* 모드 전환 탭 */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={switchToAuto}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              mode === "auto"
                ? "bg-accent text-white shadow-lg shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            <MdAutoAwesome size={16} />
            Moody 추천
          </button>
          <button
            onClick={switchToQuiz}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              mode === "quiz"
                ? "bg-accent text-white shadow-lg shadow-black/5"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            <MdQuestionAnswer size={16} />
            Moody에게 물어보기
          </button>
          <button
            onClick={switchToManual}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              mode === "manual"
                ? "bg-white/10 text-white border border-white/20"
                : "bg-lineblack text-lightgray hover:bg-border hover:text-white"
            }`}
          >
            <MdTune size={16} />
            직접 선택
          </button>
        </div>

      </div>

      {/* 퀴즈 모드 */}
      {mode === "quiz" && tracks.length === 0 && (
        <MoodyQuiz
          loading={tracksLoading}
          onComplete={(result) => {
            setMood(result.mood);
            setFeeling(result.feeling);
            setQuizComment(result.comment);
            fetchRecommendations();
          }}
        />
      )}

      {/* 수동 모드: 선택기 */}
      {mode === "manual" && (
        <div className="space-y-5 md:space-y-6 mb-6">
          <MoodSelector selected={mood} onSelect={setMood} />
          <FeelingSelector selected={feeling} onSelect={setFeeling} />

          <div className="flex items-center gap-3">
            <button
              onClick={fetchRecommendations}
              disabled={!hasSelection || tracksLoading}
              className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
                hasSelection && !tracksLoading
                  ? "bg-accent text-white hover:bg-accent-hover hover:scale-105 active:scale-95 shadow-lg shadow-black/5"
                  : "bg-lineblack text-lightgray cursor-not-allowed"
              }`}
            >
              {tracksLoading ? "추천받는 중..." : "추천받기"}
            </button>

            {(mood || feeling) && (
              <button
                onClick={() => {
                  setMood(null);
                  setFeeling(null);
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

      {/* 자동/퀴즈 모드: 다른 추천 받기 버튼 */}
      {(mode === "auto" || mode === "quiz") && tracks.length > 0 && !tracksLoading && (
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => { setTracks([]); fetchRecommendations(); }}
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
        loading={tracksLoading}
        onPlay={(track) => playTrack(track, tracks)}
      />

      {/* 나를 위한 추천 바로가기 */}
      {tracks.length === 0 && !tracksLoading && !error && mode === "auto" && weatherLoading && (
        <div /> // 날씨 로딩 중엔 빈 공간
      )}

      <Link
        href="/for-you"
        className="mt-8 flex items-center justify-between p-4 rounded-xl bg-lineblack hover:bg-border transition-colors group border border-transparent hover:border-accent/10"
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
