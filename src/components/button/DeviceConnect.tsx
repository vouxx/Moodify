"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  TbDeviceDesktop,
  TbDeviceMobile,
  TbDeviceSpeaker,
  TbDeviceTv,
  TbDevices,
} from "react-icons/tb";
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
              thisDeviceActive || open ? "text-green opacity-100" : "text-white opacity-70"
            }`}
          />
        </button>
        {thisDeviceActive && (
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-1 h-1 rounded-full bg-green" />
        )}
      </div>

      {open && (
        <div className="absolute bottom-10 right-0 w-72 bg-[#282828] rounded-lg shadow-2xl border border-[#383838] py-3 z-50">
          <div className="px-4 mb-2">
            <h3 className="text-sm font-bold text-white">기기에 연결</h3>
          </div>

          {loading ? (
            <div className="flex justify-center py-6">
              <div className="w-5 h-5 border-2 border-[#535353] border-t-white rounded-full animate-spin" />
            </div>
          ) : devices.length === 0 ? (
            <p className="text-xs text-lightgray text-center py-6">
              사용 가능한 기기가 없습니다
            </p>
          ) : (
            <ul>
              {devices.map((device) => (
                <li key={device.id}>
                  <button
                    onClick={() => transferPlayback(device.id)}
                    disabled={device.is_restricted}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/10 ${
                      device.is_active ? "text-green" : "text-white"
                    } ${device.is_restricted ? "opacity-40 cursor-not-allowed" : ""}`}
                  >
                    <DeviceIcon type={device.type} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {device.name}
                      </p>
                      {device.is_active && (
                        <p className="text-xs text-green">현재 재생 중</p>
                      )}
                    </div>
                    {device.is_active && (
                      <span className="w-2 h-2 rounded-full bg-green flex-shrink-0" />
                    )}
                  </button>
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
