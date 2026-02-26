"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";
import type { SpotifyTrack } from "./spotify";
import { extractDjContext } from "./djMode";
import { fetchPreferences } from "./prefetch";
import { readCache, writeCache } from "./clientCache";
import { saveLastPlayed, loadLastPlayed } from "./lastPlayed";

declare global {
  interface Window {
    Spotify: typeof Spotify;
    onSpotifyWebPlaybackSDKReady: () => void;
  }
}

export interface AudioFeatures {
  tempo: number;
  energy: number;
}

interface PlayerState {
  queue: SpotifyTrack[];
  currentIndex: number;
  currentTrack: SpotifyTrack | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  sdkReady: boolean;
  sidebarOpen: boolean;
  leftSidebarCollapsed: boolean;
  leftSidebarWidth: number;
  isFullscreen: boolean;
  isPip: boolean;
  rightPanelTab: "queue" | "lyrics" | "analysis";
  analysisData: SpotifyTrack[] | null;
  audioFeatures: AudioFeatures | null;
  isMobileExpanded: boolean;
  isVisualizerOpen: boolean;
  crossfadeDuration: number;
  djMode: boolean;
  smartContinuePrompt: boolean;
  lastPlayedRestored: boolean;
}

interface PlayerActions {
  playTrack: (track: SpotifyTrack, queue?: SpotifyTrack[]) => void;
  loadQueue: (tracks: SpotifyTrack[]) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleSidebar: () => void;
  toggleLeftSidebar: () => void;
  setLeftSidebarWidth: (width: number) => void;
  toggleFullscreen: () => void;
  togglePip: () => void;
  playQueueIndex: (index: number) => void;
  reorderQueue: (oldIndex: number, newIndex: number) => void;
  removeFromQueue: (index: number) => void;
  setRightPanelTab: (tab: "queue" | "lyrics" | "analysis") => void;
  setAnalysisData: (tracks: SpotifyTrack[] | null) => void;
  toggleMobileExpanded: () => void;
  toggleVisualizer: () => void;
  setCrossfadeDuration: (duration: number) => void;
  toggleDjMode: () => void;
  setSmartContinuePrompt: (show: boolean) => void;
  appendToQueueAndPlay: (tracks: SpotifyTrack[]) => void;
}

type PlayerContextValue = PlayerState & PlayerActions;

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const playerRef = useRef<Spotify.Player | null>(null);
  const deviceIdRef = useRef<string | null>(null);

  const [queue, setQueue] = useState<SpotifyTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [playId, setPlayId] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(100);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [sdkReady, setSdkReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [leftSidebarWidth, setLeftSidebarWidthState] = useState(240);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPip, setIsPip] = useState(false);
  const [rightPanelTab, setRightPanelTabState] = useState<"queue" | "lyrics" | "analysis">("queue");
  const [analysisData, setAnalysisDataState] = useState<SpotifyTrack[] | null>(null);
  const [audioFeatures, setAudioFeatures] = useState<AudioFeatures | null>(null);
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const [crossfadeDuration, setCrossfadeDurationState] = useState(0);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [djMode, setDjMode] = useState(false);
  const [smartContinuePrompt, setSmartContinuePrompt] = useState(false);
  const [lastPlayedRestored, setLastPlayedRestored] = useState(false);
  const lastPlayedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const djFetchingRef = useRef(false);
  const previousVolumeRef = useRef(100);
  const volumeRef = useRef(100);

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] ?? null : null;
  const accessToken = session?.accessToken;
  const accessTokenRef = useRef(accessToken);
  const prefsLoadedRef = useRef(false);
  const prefsAppliedRef = useRef(false);
  const savePrefTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 토큰이 갱신되면 ref도 업데이트 (SDK 콜백에서 항상 최신 토큰 사용)
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  // 로그인 시 MongoDB에서 유저 설정 불러오기 (공유 캐시 사용)
  useEffect(() => {
    if (!session || prefsLoadedRef.current) return;
    prefsLoadedRef.current = true;
    fetchPreferences()
      .then((data: any) => {
        if (!data?.preferences) return;
        const p = data.preferences;
        if (typeof p.volume === "number") {
          setVolumeState(p.volume);
          volumeRef.current = p.volume;
          // SDK가 이미 ready면 즉시 볼륨 적용
          playerRef.current?.setVolume(p.volume / 100);
        }
        if (typeof p.crossfadeDuration === "number") setCrossfadeDurationState(p.crossfadeDuration);
        if (typeof p.shuffle === "boolean") setShuffle(p.shuffle);
        if (p.repeat === "off" || p.repeat === "all" || p.repeat === "one") setRepeat(p.repeat);
        if (typeof p.djMode === "boolean") setDjMode(p.djMode);
        // 로드된 값이 적용된 후에만 저장 활성화 (초기값 덮어쓰기 방지)
        setTimeout(() => { prefsAppliedRef.current = true; }, 500);
      })
      .catch(() => { prefsAppliedRef.current = true; });
  }, [session]);

  // 셔플/반복/볼륨/크로스페이드 변경 시 MongoDB에 저장 (디바운스)
  useEffect(() => {
    if (!prefsAppliedRef.current || !session) return;
    if (savePrefTimerRef.current) clearTimeout(savePrefTimerRef.current);
    savePrefTimerRef.current = setTimeout(() => {
      fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shuffle, repeat, volume, crossfadeDuration, djMode }),
      }).catch(() => {});
    }, 2000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffle, repeat, volume, crossfadeDuration, djMode]);

  // 마지막 재생곡 복원 (큐가 비어있을 때만)
  useEffect(() => {
    if (queue.length > 0 || !session) return;
    const last = loadLastPlayed();
    if (last && last.queue.length > 0) {
      setQueue(last.queue);
      setCurrentIndex(last.index >= 0 ? last.index : 0);
      setLastPlayedRestored(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // 트랙 변경 시 마지막 재생 상태 저장 (3초 디바운스)
  useEffect(() => {
    if (!currentTrack || !session) return;
    // 복원 직후 재저장 방지
    if (lastPlayedRestored) { setLastPlayedRestored(false); return; }
    if (lastPlayedTimerRef.current) clearTimeout(lastPlayedTimerRef.current);
    lastPlayedTimerRef.current = setTimeout(() => {
      saveLastPlayed({ track: currentTrack, queue, index: currentIndex });
    }, 3000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, session]);

  // SDK 스크립트 로드 + Player 초기화
  useEffect(() => {
    if (!accessToken) return;

    const initPlayer = () => {
      const player = new window.Spotify.Player({
        name: "Moodify Web Player",
        getOAuthToken: (cb) => cb(accessTokenRef.current ?? ""),
        volume: volumeRef.current / 100,
      });

      player.addListener("ready", ({ device_id }) => {
        deviceIdRef.current = device_id;
        // SDK ready 시 저장된 볼륨 적용 (preferences가 먼저 로드됐을 수 있음)
        player.setVolume(volumeRef.current / 100);
        setSdkReady(true);
      });

      player.addListener("not_ready", () => {
        setSdkReady(false);
      });

      player.addListener("initialization_error", ({ message }) => {
        console.error("[SDK] Init error:", message);
      });

      player.addListener("authentication_error", ({ message }) => {
        console.error("[SDK] Auth error:", message);
      });

      player.addListener("account_error", ({ message }) => {
        console.error("[SDK] Account error (Premium required):", message);
      });

      player.addListener("player_state_changed", (state) => {
        if (!state) {
          // SDK disconnected — attempt reconnect
          player.connect();
          return;
        }
        setIsPlaying(!state.paused);
        progressRef.current = state.position / 1000;
        setProgress(progressRef.current);
        setDuration(state.duration / 1000);
      });

      player.connect().then((success) => {
        if (!success) console.error("[SDK] Failed to connect");
      });
      playerRef.current = player;
    };

    if (window.Spotify) {
      initPlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initPlayer;
      if (!document.querySelector('script[src="https://sdk.scdn.co/spotify-player.js"]')) {
        const script = document.createElement("script");
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      playerRef.current?.disconnect();
      playerRef.current = null;
      deviceIdRef.current = null;
      setSdkReady(false);
    };
  }, [accessToken]);

  // Progress 업데이트: rAF 기반 로컬 카운터 (SDK 호출 최소화)
  // ref로 실시간 추적, state는 250ms마다 동기화 (리렌더 최소화)
  const endHandledRef = useRef(false);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  useEffect(() => {
    endHandledRef.current = false;
  }, [currentIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    let raf: number;
    let lastTime = performance.now();
    let lastSync = 0;
    const tick = () => {
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      progressRef.current += delta;

      // UI state는 250ms마다 동기화
      if (now - lastSync > 250) {
        lastSync = now;
        setProgress(progressRef.current);
      }

      // 트랙 종료 감지 (ref 기반, state 의존 없음)
      const dur = durationRef.current;
      if (dur > 0 && progressRef.current >= dur - 0.5 && !endHandledRef.current) {
        endHandledRef.current = true;
        handleEnded();
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  const handleEnded = useCallback(() => {
    if (repeat === "one") {
      // 한 곡 반복: 처음부터 다시 재생
      if (playerRef.current && accessTokenRef.current && deviceIdRef.current) {
        const track = queue[currentIndex];
        if (track) {
          fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceIdRef.current}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessTokenRef.current}`,
            },
            body: JSON.stringify({ uris: [track.uri] }),
          });
        }
      }
      progressRef.current = 0;
      setProgress(0);
      // 다시 반복할 수 있도록 종료 플래그 리셋 (재생 재시작 후 즉시 재트리거 방지)
      setTimeout(() => { endHandledRef.current = false; }, 1500);
      return;
    }

    // DJ 모드: 큐 잔여 3곡 이하 시 자동 프리페치
    if (djMode && !djFetchingRef.current) {
      const remaining = queue.length - currentIndex - 1;
      if (remaining <= 3) {
        djFetchingRef.current = true;
        const ctx = extractDjContext(queue.slice(Math.max(0, currentIndex - 4), currentIndex + 1));
        fetch("/api/dj-next", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ctx),
        })
          .then((r) => r.ok ? r.json() : null)
          .then((data) => {
            if (data?.tracks?.length > 0) {
              const existingIds = new Set(queue.map((t) => t.id));
              const newTracks = data.tracks.filter((t: SpotifyTrack) => !existingIds.has(t.id));
              if (newTracks.length > 0) {
                setQueue((prev) => [...prev, ...newTracks]);
              }
            }
          })
          .catch(() => {})
          .finally(() => { djFetchingRef.current = false; });
      }
    }

    setCurrentIndex((prev) => {
      let nextIdx: number;
      if (shuffle) {
        // 셔플: 현재 곡을 제외하고 랜덤 선택
        if (queue.length <= 1) return prev;
        do {
          nextIdx = Math.floor(Math.random() * queue.length);
        } while (nextIdx === prev);
      } else {
        nextIdx = prev + 1;
      }

      if (nextIdx >= queue.length) {
        if (repeat === "all") return 0;
        // 스마트 이어듣기: DJ 모드 OFF + 반복 OFF → 이어듣기 제안
        if (!djMode && repeat === "off") {
          setSmartContinuePrompt(true);
        }
        setIsPlaying(false);
        return prev;
      }
      return nextIdx;
    });
    setPlayId((n) => n + 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat, shuffle, queue, currentIndex, djMode]);

  // playId 변경 시 Spotify API로 재생 (playTrack/next/prev에서만 트리거)
  useEffect(() => {
    if (playId === 0 || currentIndex < 0 || !accessToken || !sdkReady || !deviceIdRef.current) return;

    const track = queue[currentIndex];
    if (!track) return;

    fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceIdRef.current}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ uris: [track.uri] }),
    }).then((res) => {
      if (res.ok) {
        setIsPlaying(true);
      } else {
        console.error("[SDK] Play failed:", res.status, res.statusText);
      }
    }).catch((err) => console.error("[SDK] Play error:", err));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId, accessToken, sdkReady]);

  const loadQueue = useCallback((tracks: SpotifyTrack[]) => {
    setQueue(tracks);
  }, []);

  const playTrack = useCallback(
    (track: SpotifyTrack, newQueue?: SpotifyTrack[]) => {
      if (newQueue) {
        // 클릭한 트랙부터 시작하도록 큐 회전: [13,14,...,20,1,2,...,12]
        const idx = newQueue.findIndex((t) => t.id === track.id);
        const rotated = idx > 0
          ? [...newQueue.slice(idx), ...newQueue.slice(0, idx)]
          : newQueue;
        setQueue(rotated);
        setCurrentIndex(0);
      } else {
        const idx = queue.findIndex((t) => t.id === track.id);
        if (idx >= 0) {
          setQueue((prev) => [...prev.slice(idx), ...prev.slice(0, idx)]);
          setCurrentIndex(0);
        } else {
          setQueue((prev) => [track, ...prev]);
          setCurrentIndex(0);
        }
      }
      setPlayId((n) => n + 1);
    },
    [queue]
  );

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    player.getCurrentState().then((state) => {
      if (state) {
        // SDK connected, use native toggle
        player.togglePlay();
      } else {
        // SDK disconnected — fallback to REST API
        const token = accessTokenRef.current;
        const deviceId = deviceIdRef.current;
        if (!token || !deviceId) return;

        const endpoint = isPlaying
          ? "https://api.spotify.com/v1/me/player/pause"
          : "https://api.spotify.com/v1/me/player/play";

        fetch(`${endpoint}?device_id=${deviceId}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
          if (res.ok) setIsPlaying(!isPlaying);
        }).catch(() => {});

        // Attempt SDK reconnect for future calls
        player.connect();
      }
    }).catch(() => {
      // getCurrentState failed — try REST API
      const token = accessTokenRef.current;
      const deviceId = deviceIdRef.current;
      if (!token || !deviceId) return;

      const endpoint = isPlaying
        ? "https://api.spotify.com/v1/me/player/pause"
        : "https://api.spotify.com/v1/me/player/play";

      fetch(`${endpoint}?device_id=${deviceId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => {
        if (res.ok) setIsPlaying(!isPlaying);
      }).catch(() => {});
    });
  }, [isPlaying]);

  const next = useCallback(() => {
    if (queue.length === 0) return;

    setCurrentIndex((prev) => {
      let nextIdx: number;
      if (shuffle) {
        if (queue.length <= 1) return prev;
        do {
          nextIdx = Math.floor(Math.random() * queue.length);
        } while (nextIdx === prev);
      } else {
        nextIdx = prev + 1;
      }

      if (nextIdx >= queue.length) {
        if (repeat === "all") return 0;
        return prev;
      }
      return nextIdx;
    });
    setPlayId((n) => n + 1);
  }, [queue.length, shuffle, repeat]);

  const seek = useCallback((time: number) => {
    playerRef.current?.seek(time * 1000);
    progressRef.current = time;
    setProgress(time);
  }, []);

  const prev = useCallback(() => {
    // 3초 이상 재생했으면 처음으로
    if (progressRef.current > 3) {
      seek(0);
      return;
    }

    setCurrentIndex((prevIdx) => (prevIdx > 0 ? prevIdx - 1 : prevIdx));
    setPlayId((n) => n + 1);
  }, [seek]);

  const volumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    volumeRef.current = vol;
    // SDK 볼륨 조절은 디바운스 (드래그 중 과도한 호출 방지)
    if (volumeTimerRef.current) clearTimeout(volumeTimerRef.current);
    volumeTimerRef.current = setTimeout(() => {
      playerRef.current?.setVolume(vol / 100);
    }, 50);
  }, []);

  const toggleMute = useCallback(() => {
    if (volume > 0) {
      previousVolumeRef.current = volume;
      setVolume(0);
    } else {
      setVolume(previousVolumeRef.current || 100);
    }
  }, [volume, setVolume]);

  const playQueueIndex = useCallback((index: number) => {
    setCurrentIndex(index);
    setPlayId((n) => n + 1);
  }, []);

  const reorderQueue = useCallback((oldIndex: number, newIndex: number) => {
    setQueue((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(oldIndex, 1);
      updated.splice(newIndex, 0, removed);
      return updated;
    });
    setCurrentIndex((prevIdx) => {
      if (prevIdx === oldIndex) return newIndex;
      if (oldIndex < prevIdx && newIndex >= prevIdx) return prevIdx - 1;
      if (oldIndex > prevIdx && newIndex <= prevIdx) return prevIdx + 1;
      return prevIdx;
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== index));
    setCurrentIndex((prevIdx) => {
      if (index < prevIdx) return prevIdx - 1;
      if (index === prevIdx) return prevIdx;
      return prevIdx;
    });
  }, []);

  const setRightPanelTab = useCallback((tab: "queue" | "lyrics" | "analysis") => {
    setRightPanelTabState(tab);
    if (tab === "analysis") setSidebarOpen(true);
  }, []);

  const setAnalysisData = useCallback((tracks: SpotifyTrack[] | null) => {
    setAnalysisDataState(tracks);
  }, []);

  const toggleDjMode = useCallback(() => setDjMode((s) => !s), []);

  const appendToQueueAndPlay = useCallback((tracks: SpotifyTrack[]) => {
    if (tracks.length === 0) return;
    setQueue((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const newTracks = tracks.filter((t) => !existingIds.has(t.id));
      if (newTracks.length === 0) return prev;
      const nextIdx = prev.length;
      setTimeout(() => {
        setCurrentIndex(nextIdx);
        setPlayId((n) => n + 1);
        setIsPlaying(true);
      }, 0);
      return [...prev, ...newTracks];
    });
  }, []);
  const toggleMobileExpanded = useCallback(() => setIsMobileExpanded((s) => !s), []);
  const toggleVisualizer = useCallback(() => setIsVisualizerOpen((s) => !s), []);
  const setCrossfadeDuration = useCallback((d: number) => setCrossfadeDurationState(d), []);

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);

  const toggleSidebar = useCallback(() => setSidebarOpen((s) => !s), []);
  const toggleLeftSidebar = useCallback(() => setLeftSidebarCollapsed((s) => !s), []);
  const setLeftSidebarWidth = useCallback((width: number) => setLeftSidebarWidthState(width), []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // ESC로 전체화면 종료 시 state 동기화
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePip = useCallback(() => setIsPip((s) => !s), []);

  // 트랙 변경 시 audio features fetch (sessionStorage 캐시)
  useEffect(() => {
    if (!currentTrack?.id) {
      setAudioFeatures(null);
      return;
    }
    let cancelled = false;
    const cacheKey = `af_${currentTrack.id}`;

    // 캐시 확인
    const cached = readCache<{ tempo: number; energy: number }>(cacheKey);
    if (cached) {
      setAudioFeatures({ tempo: cached.tempo, energy: cached.energy });
      return;
    }

    fetch(`/api/audio-features/${currentTrack.id}`)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (cancelled) return;
        if (data?.tempo != null) {
          setAudioFeatures({ tempo: data.tempo, energy: data.energy });
          writeCache(cacheKey, data);
        } else {
          setAudioFeatures(null);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [currentTrack?.id]);

  // 큐에 트랙이 추가되면 사이드바 자동 열기
  useEffect(() => {
    if (queue.length > 0) setSidebarOpen(true);
  }, [queue.length]);

  const toggleRepeat = useCallback(
    () =>
      setRepeat((r) => {
        if (r === "off") return "all";
        if (r === "all") return "one";
        return "off";
      }),
    []
  );

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        currentTrack,
        isPlaying,
        progress,
        duration,
        volume,
        shuffle,
        repeat,
        sdkReady,
        sidebarOpen,
        leftSidebarCollapsed,
        leftSidebarWidth,
        isFullscreen,
        isPip,
        isMobileExpanded,
        rightPanelTab,
        analysisData,
        audioFeatures,
        isVisualizerOpen,
        crossfadeDuration,
        djMode,
        smartContinuePrompt,
        lastPlayedRestored,
        playTrack,
        loadQueue,
        togglePlay,
        next,
        prev,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        toggleSidebar,
        toggleLeftSidebar,
        setLeftSidebarWidth,
        toggleFullscreen,
        togglePip,
        toggleMobileExpanded,
        playQueueIndex,
        reorderQueue,
        removeFromQueue,
        setRightPanelTab,
        setAnalysisData,
        toggleVisualizer,
        setCrossfadeDuration,
        toggleDjMode,
        setSmartContinuePrompt,
        appendToQueueAndPlay,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
