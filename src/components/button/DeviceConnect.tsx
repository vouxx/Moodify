"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  TbDeviceDesktop,
  TbDeviceMobile,
  TbDeviceSpeaker,
  TbDeviceTv,
  TbDevices,
  TbRefresh,
} from "react-icons/tb";
import { IoVolumeHigh } from "react-icons/io5";
import Button from "@/components/button/common/Button";

const THIS_PLAYER_NAME = "Moodify Web Player";

interface SpotifyDevice {
  id: string;
  is_active: boolean;
  is_restricted: boolean;
  name: string;
  type: string;
  volume_percent: number | null;
}

function DeviceIcon({ type, size = 20 }: { type: string; size?: number }) {
  switch (type.toLowerCase()) {
    case "computer":
      return <TbDeviceDesktop size={size} />;
    case "smartphone":
      return <TbDeviceMobile size={size} />;
    case "speaker":
    case "castaudio":
      return <TbDeviceSpeaker size={size} />;
    case "tv":
    case "castvideo":
      return <TbDeviceTv size={size} />;
    default:
      return <TbDevices size={size} />;
  }
}


export default function DeviceConnectButton() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState<SpotifyDevice[]>([]);
  const [loading, setLoading] = useState(false);
  const [thisDeviceActive, setThisDeviceActive] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchDevices = useCallback(async () => {
    if (!session?.accessToken) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.spotify.com/v1/me/player/devices", {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list: SpotifyDevice[] = data.devices ?? [];
        setDevices(list);

        const active = list.find((d) => d.is_active);
        setThisDeviceActive(!!active && active.name === THIS_PLAYER_NAME);
      }
    } catch (e) {
      console.error("Failed to fetch devices:", e);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  // 마운트 시 + 30초마다 기기 상태 확인
  useEffect(() => {
    if (!session?.accessToken) return;
    fetchDevices();
    const id = setInterval(fetchDevices, 30000);
    return () => clearInterval(id);
  }, [session?.accessToken, fetchDevices]);

  const transferPlayback = async (deviceId: string) => {
    if (!session?.accessToken) return;
    try {
      await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ device_ids: [deviceId], play: true }),
      });
      await fetchDevices();
    } catch (e) {
      console.error("Failed to transfer playback:", e);
    }
  };

  const volumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setDeviceVolume = useCallback(
    (deviceId: string, volume: number) => {
      if (!session?.accessToken) return;
      // 로컬 즉시 업데이트
      setDevices((prev) =>
        prev.map((d) => (d.id === deviceId ? { ...d, volume_percent: volume } : d))
      );
      // 디바운스 200ms
      if (volumeTimerRef.current) clearTimeout(volumeTimerRef.current);
      volumeTimerRef.current = setTimeout(() => {
        fetch(
          `https://api.spotify.com/v1/me/player/volume?volume_percent=${Math.round(volume)}&device_id=${deviceId}`,
          {
            method: "PUT",
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        ).catch(() => {});
      }, 200);
    },
    [session?.accessToken]
  );

  const handleClick = () => {
    if (!open) fetchDevices();
    setOpen((v) => !v);
  };

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <div className="relative mx-1.5">
        <button
          title="기기 연결"
          onClick={handleClick}
          className="flex items-center justify-center transition-all duration-300 ease-in-out opacity-70 hover:opacity-100"
        >
          <TbDeviceDesktop
            size="20"
            className={`transition-colors ${
              thisDeviceActive || open ? "text-pink opacity-100" : "text-white opacity-70"
            }`}
          />
        </button>
        {thisDeviceActive && (
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-1 h-1 rounded-full bg-pink" />
        )}
      </div>

      {open && (
        <div className="absolute bottom-10 right-0 w-80 glass-panel py-3 z-50">
          <div className="px-4 mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">기기에 연결</h3>
            <button
              onClick={fetchDevices}
              disabled={loading}
              className="p-1 text-white/40 hover:text-white transition-colors"
              title="새로고침"
            >
              <TbRefresh size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {loading && devices.length === 0 ? (
            <div className="flex justify-center py-6">
              <div className="w-5 h-5 border-2 border-[#535353] border-t-white rounded-full animate-spin" />
            </div>
          ) : devices.length === 0 ? (
            <p className="text-xs text-lightgray text-center py-6">
              사용 가능한 기기가 없습니다
            </p>
          ) : (
            <ul className="space-y-0.5">
              {devices.map((device) => (
                <li key={device.id} className="px-2">
                  <div
                    className={`rounded-lg transition-colors ${
                      device.is_active ? "bg-white/5" : ""
                    }`}
                  >
                    <button
                      onClick={() => transferPlayback(device.id)}
                      disabled={device.is_restricted}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/10 rounded-lg ${
                        device.is_active ? "text-pink" : "text-white"
                      } ${device.is_restricted ? "opacity-40 cursor-not-allowed" : ""}`}
                    >
                      <DeviceIcon type={device.type} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {device.name}
                        </p>
                        {device.is_active && (
                          <p className="text-xs text-pink">이 기기에서 재생 중</p>
                        )}
                      </div>
                      {device.is_active && (
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
                      )}
                    </button>

                    {/* 볼륨 슬라이더 — 활성 기기만 */}
                    {device.is_active && device.volume_percent !== null && (
                      <div className="flex items-center gap-2 px-3 pb-2.5">
                        <IoVolumeHigh size={14} className="text-white/40 shrink-0" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={device.volume_percent}
                          onChange={(e) => setDeviceVolume(device.id, Number(e.target.value))}
                          className="input_range flex-1"
                        />
                        <span className="text-[10px] text-white/30 w-7 text-right shrink-0">
                          {device.volume_percent}%
                        </span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!loading && devices.length > 0 && !devices.some((d) => d.is_active) && (
            <p className="text-[11px] text-lightgray px-4 mt-2">
              기기를 선택하면 재생이 해당 기기로 전환됩니다
            </p>
          )}
        </div>
      )}
    </div>
  );
}
