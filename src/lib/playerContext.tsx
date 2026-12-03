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
import { fetchPreferences, invalidatePreferences } from "./prefetch";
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
  crossfadeDuration: number;
  djMode: boolean;
  smartContinuePrompt: boolean;
  lastPlayedRestored: boolean;
  playerError: string | null;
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
  setPip: (open: boolean) => void;
  playQueueIndex: (index: number) => void;
  reorderQueue: (oldIndex: number, newIndex: number) => void;
  removeFromQueue: (index: number) => void;
  setRightPanelTab: (tab: "queue" | "lyrics" | "analysis") => void;
  setAnalysisData: (tracks: SpotifyTrack[] | null) => void;
  toggleMobileExpanded: () => void;
  setCrossfadeDuration: (duration: number) => void;
  toggleDjMode: () => void;
  setSmartContinuePrompt: (show: boolean) => void;
  appendToQueueAndPlay: (tracks: SpotifyTrack[]) => void;
  clearPlayerError: () => void;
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
  const [audioFeaturesState, setAudioFeaturesState] = useState<(AudioFeatures & { trackId: string }) | null>(null);
  const [crossfadeDuration, setCrossfadeDurationState] = useState(0);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [djMode, setDjMode] = useState(false);
  const [smartContinuePrompt, setSmartContinuePrompt] = useState(false);
  const [lastPlayedRestored, setLastPlayedRestored] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  // 복원 직후 1회 재저장을 건너뛰기 위한 플래그 (UI용 lastPlayedRestored와 분리)
  const skipNextSaveRef = useRef(false);
  const lastPlayedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const djFetchingRef = useRef(false);
  const previousVolumeRef = useRef(100);
  const volumeRef = useRef(100);

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] ?? null : null;
  const accessToken = session?.accessToken;
  const hasToken = !!accessToken;
  const accessTokenRef = useRef(accessToken);
  const endHandledRef = useRef(false);
  const durationRef = useRef(0);
  const handleEndedRef = useRef<() => void>(() => {});
  const prefsLoadedRef = useRef(false);
  const prefsAppliedRef = useRef(false);
  const savePrefTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 토큰이 갱신되면 ref도 업데이트 (SDK 콜백에서 항상 최신 토큰 사용)
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  // 로그인 시 서버에서 유저 설정 불러오기 (공유 캐시 사용)
  useEffect(() => {
    if (!session || prefsLoadedRef.current) return;
    prefsLoadedRef.current = true;
    fetchPreferences()
      .then((data) => {
        if (!data?.preferences) {
          // 로드 실패: 기본값으로 서버 설정을 덮어쓰지 않도록 저장은 막아 두고, 다음 세션 갱신 때 다시 시도
          prefsLoadedRef.current = false;
          return;
        }
        const p = data.preferences as Record<string, unknown>;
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
      });
  }, [session]);

  // 셔플/반복/볼륨/크로스페이드 변경 시 서버에 저장 (디바운스)
  useEffect(() => {
    if (!prefsAppliedRef.current || !session) return;
    if (savePrefTimerRef.current) clearTimeout(savePrefTimerRef.current);
    savePrefTimerRef.current = setTimeout(() => {
      fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shuffle, repeat, volume, crossfadeDuration, djMode }),
      })
        .then((res) => { if (res.ok) invalidatePreferences(); })
        .catch(() => {});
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
      skipNextSaveRef.current = true;
      setLastPlayedRestored(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // 트랙 변경 시 마지막 재생 상태 저장 (3초 디바운스)
  useEffect(() => {
    if (!currentTrack || !session) return;
    // 복원 직후 재저장 방지
    if (skipNextSaveRef.current) { skipNextSaveRef.current = false; return; }
    if (lastPlayedTimerRef.current) clearTimeout(lastPlayedTimerRef.current);
    lastPlayedTimerRef.current = setTimeout(() => {
      saveLastPlayed({ track: currentTrack, queue, index: currentIndex });
    }, 3000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, session]);

  // SDK 스크립트 로드 + Player 초기화
  // 토큰 값 자체가 아니라 유무에만 의존 (갱신 때마다 플레이어를 재생성하면 재생이 끊김)
  useEffect(() => {
    if (!hasToken) return;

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
        setPlayerError("이 브라우저에서는 플레이어를 시작할 수 없어요.");
      });

      player.addListener("authentication_error", ({ message }) => {
        console.error("[SDK] Auth error:", message);
        setPlayerError("Spotify 인증에 실패했어요. 다시 로그인해 주세요.");
      });

      player.addListener("account_error", ({ message }) => {
        console.error("[SDK] Account error (Premium required):", message);
        setPlayerError("Spotify Premium 계정에서만 재생할 수 있어요.");
      });

      player.addListener("player_state_changed", (state) => {
        if (!state) {
          // SDK disconnected — attempt reconnect
          player.connect().catch(() => {});
          return;
        }
        // 곡이 자연 종료되면 SDK가 position 0 + paused 상태를 보낸다.
        // 타이머가 종료 시점(백그라운드 탭 스로틀 등)을 놓친 경우 여기서 다음 곡으로 넘긴다.
        const endedNaturally =
          state.paused &&
          state.position === 0 &&
          durationRef.current > 0 &&
          progressRef.current >= durationRef.current - 3 &&
          !endHandledRef.current;
        setIsPlaying(!state.paused);
        progressRef.current = state.position / 1000;
        setProgress(progressRef.current);
        durationRef.current = state.duration / 1000;
        setDuration(state.duration / 1000);
        if (endedNaturally) {
          endHandledRef.current = true;
          handleEndedRef.current();
        }
      });

      player.connect().then((success) => {
        if (!success) {
          console.error("[SDK] Failed to connect");
          setPlayerError("플레이어 연결에 실패했어요.");
        }
      }).catch(() => {});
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
  }, [hasToken]);

  // 다음에 재생할 인덱스. 더 넘어갈 곡이 없으면 null
  const getNextIndex = useCallback((): number | null => {
    if (queue.length === 0) return null;
    if (shuffle && queue.length > 1) {
      // 셔플: 현재 곡을 제외하고 랜덤 선택
      let nextIdx: number;
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === currentIndex);
      return nextIdx;
    }
    const nextIdx = currentIndex + 1;
    if (nextIdx < queue.length) return nextIdx;
    return repeat === "all" ? 0 : null;
  }, [queue.length, currentIndex, shuffle, repeat]);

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
          }).catch((err) => console.error("[SDK] Play error:", err));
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

    const nextIdx = getNextIndex();
    if (nextIdx === null) {
      // 큐의 끝: 같은 곡을 다시 틀지 않도록 playId는 올리지 않는다
      // 스마트 이어듣기: DJ 모드 OFF + 반복 OFF → 이어듣기 제안
      if (!djMode && repeat === "off") {
        setSmartContinuePrompt(true);
      }
      setIsPlaying(false);
      return;
    }
    // 새 곡의 SDK 상태가 도착하기 전에 이전 곡의 진행 시간으로 종료가 다시 감지되지 않도록 리셋
    progressRef.current = 0;
    setProgress(0);
    setCurrentIndex(nextIdx);
    setPlayId((n) => n + 1);
  }, [repeat, queue, currentIndex, djMode, getNextIndex]);

  // 타이머/SDK 콜백에서 항상 최신 handleEnded(반복/셔플/DJ/큐 상태)를 쓰도록 ref로 보관
  useEffect(() => {
    handleEndedRef.current = handleEnded;
  }, [handleEnded]);

  // Progress 업데이트: rAF 기반 로컬 카운터 (SDK 호출 최소화)
  // ref로 실시간 추적, state는 250ms마다 동기화 (리렌더 최소화)
  useEffect(() => {
    if (!isPlaying) return;
    let raf: number;
    let lastTime = performance.now();
    let lastSync = 0;
    const advance = () => {
      const now = performance.now();
      progressRef.current += (now - lastTime) / 1000;
      lastTime = now;
      return now;
    };
    const tick = () => {
      const now = advance();

      // UI state는 250ms마다 동기화
      if (now - lastSync > 250) {
        lastSync = now;
        setProgress(progressRef.current);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // 트랙 종료 감지는 타이머로 (rAF는 백그라운드 탭에서 멈추므로 다음 곡으로 넘어가지 못함)
    const endTimer = setInterval(() => {
      advance();
      const dur = durationRef.current;
      if (dur > 0 && progressRef.current >= dur - 0.5 && !endHandledRef.current) {
        endHandledRef.current = true;
        handleEndedRef.current();
      }
    }, 250);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(endTimer);
    };
  }, [isPlaying]);

  // playId 변경 시 Spotify API로 재생 (playTrack/next/prev에서만 트리거)
  useEffect(() => {
    const token = accessTokenRef.current;
    if (playId === 0 || currentIndex < 0 || !token || !sdkReady || !deviceIdRef.current) return;

    const track = queue[currentIndex];
    if (!track) return;

    // 새 재생 시작: 이전 곡의 진행 시간/종료 플래그가 남아 종료가 잘못 감지되지 않도록 초기화
    progressRef.current = 0;
    endHandledRef.current = false;

    fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceIdRef.current}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ uris: [track.uri] }),
    }).then((res) => {
      if (res.ok) {
        setIsPlaying(true);
      } else {
        console.error("[SDK] Play failed:", res.status, res.statusText);
        setPlayerError(
          res.status === 401
            ? "Spotify 세션이 만료됐어요. 다시 로그인해 주세요."
            : res.status === 403
              ? "이 곡을 재생할 수 없어요. Spotify Premium 계정인지 확인해 주세요."
              : res.status === 429
                ? "요청이 너무 많아요. 잠시 후 다시 시도해 주세요."
                : "재생에 실패했어요. 잠시 후 다시 시도해 주세요."
        );
      }
    }).catch((err) => {
      console.error("[SDK] Play error:", err);
      setPlayerError("네트워크 문제로 재생하지 못했어요.");
    });
  // 토큰은 ref로 읽는다 (갱신될 때마다 현재 곡이 처음부터 다시 재생되는 것 방지)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId, sdkReady]);

  const loadQueue = useCallback((tracks: SpotifyTrack[]) => {
    setQueue(tracks);
  }, []);

  const playTrack = useCallback(
    (track: SpotifyTrack, newQueue?: SpotifyTrack[]) => {
      if (!accessTokenRef.current) setPlayerError("Spotify로 로그인하면 재생할 수 있어요.");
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
    // 복원된 '이전에 듣던 곡'은 아직 SDK에 로드된 적이 없으므로 표시된 곡을 직접 재생
    if (playId === 0 && currentIndex >= 0 && !isPlaying) {
      if (!accessTokenRef.current) setPlayerError("Spotify로 로그인하면 재생할 수 있어요.");
      setPlayId((n) => n + 1);
      return;
    }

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
        player.connect().catch(() => {});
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
  }, [isPlaying, playId, currentIndex]);

  const next = useCallback(() => {
    const nextIdx = getNextIndex();
    // 마지막 곡(반복 OFF)에서는 현재 곡을 재시작하지 않는다
    if (nextIdx === null) return;
    setCurrentIndex(nextIdx);
    setPlayId((n) => n + 1);
  }, [getNextIndex]);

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
    if (!accessTokenRef.current) setPlayerError("Spotify로 로그인하면 재생할 수 있어요.");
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
    if (index < 0 || index >= queue.length) return;
    setQueue((prev) => prev.filter((_, i) => i !== index));
    if (index < currentIndex) {
      setCurrentIndex(currentIndex - 1);
    } else if (index === currentIndex) {
      // 현재 곡을 삭제: 표시와 실제 재생이 어긋나지 않도록 그 자리에 온 곡을 재생
      const remaining = queue.length - 1;
      if (remaining === 0) {
        playerRef.current?.pause().catch(() => {});
        setCurrentIndex(-1);
        setIsPlaying(false);
      } else {
        setCurrentIndex(Math.min(index, remaining - 1));
        // 재생한 적 없는 복원 상태(playId 0)에서는 자동 재생하지 않는다
        if (playId > 0) setPlayId((n) => n + 1);
      }
    }
  }, [queue.length, currentIndex, playId]);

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
  const setCrossfadeDuration = useCallback((d: number) => setCrossfadeDurationState(d), []);

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);

  const toggleSidebar = useCallback(() => setSidebarOpen((s) => !s), []);
  const toggleLeftSidebar = useCallback(() => setLeftSidebarCollapsed((s) => !s), []);
  const setLeftSidebarWidth = useCallback((width: number) => setLeftSidebarWidthState(width), []);

  const toggleFullscreen = useCallback(() => {
    // 실제 전환 결과는 fullscreenchange 리스너가 반영 (거부되면 상태를 되돌림)
    if (!document.fullscreenElement) {
      setIsFullscreen(true);
      document.documentElement.requestFullscreen().catch(() => setIsFullscreen(false));
    } else {
      setIsFullscreen(false);
      document.exitFullscreen().catch(() => setIsFullscreen(!!document.fullscreenElement));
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

  const setPip = useCallback((open: boolean) => setIsPip(open), []);
  const clearPlayerError = useCallback(() => setPlayerError(null), []);

  // 트랙 변경 시 audio features fetch (sessionStorage 캐시)
  const currentTrackId = currentTrack?.id;
  useEffect(() => {
    if (!currentTrackId) return;
    let cancelled = false;
    const cacheKey = `af_${currentTrackId}`;

    Promise.resolve(readCache<{ tempo: number; energy: number }>(cacheKey))
      .then((cached) => {
        if (cached) return cached;
        return fetch(`/api/audio-features/${currentTrackId}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.tempo != null) writeCache(cacheKey, data);
            return data;
          });
      })
      .then((data) => {
        if (cancelled || data?.tempo == null) return;
        setAudioFeaturesState({ trackId: currentTrackId, tempo: data.tempo, energy: data.energy });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [currentTrackId]);

  // 다른 곡의 값이 남아 보이지 않도록 현재 곡의 것만 노출
  const audioFeatures: AudioFeatures | null =
    audioFeaturesState && audioFeaturesState.trackId === currentTrackId
      ? { tempo: audioFeaturesState.tempo, energy: audioFeaturesState.energy }
      : null;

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
        crossfadeDuration,
        djMode,
        smartContinuePrompt,
        // 이번 세션에서 아직 아무것도 재생하지 않은 동안만 '복원됨'으로 표시
        lastPlayedRestored: lastPlayedRestored && playId === 0,
        playerError,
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
        setPip,
        toggleMobileExpanded,
        playQueueIndex,
        reorderQueue,
        removeFromQueue,
        setRightPanelTab,
        setAnalysisData,
        setCrossfadeDuration,
        toggleDjMode,
        setSmartContinuePrompt,
        appendToQueueAndPlay,
        clearPlayerError,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
