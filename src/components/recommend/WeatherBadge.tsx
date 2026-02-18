"use client";

import type { WeatherData } from "@/lib/weather";
import type { IconType } from "react-icons";
import { LuSun, LuCloud, LuCloudRain, LuCloudDrizzle, LuCloudLightning, LuSnowflake, LuCloudFog, LuCloudSun } from "react-icons/lu";

const WEATHER_ICONS: Record<string, IconType> = {
  clear: LuSun,
  clouds: LuCloud,
  rain: LuCloudRain,
  drizzle: LuCloudDrizzle,
  thunderstorm: LuCloudLightning,
  snow: LuSnowflake,
  mist: LuCloudFog,
};

interface Props {
  weather: WeatherData | null;
  loading: boolean;
}

export default function WeatherBadge({ weather, loading }: Props) {
  if (loading) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-lightgray mb-3">현재 날씨</h3>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lineblack text-lightgray text-sm animate-pulse">
          날씨 불러오는 중...
        </div>
      </div>
    );
  }

  if (!weather) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-lightgray mb-3">현재 날씨</h3>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lineblack text-lightgray text-sm">
          위치 정보를 허용해주세요
        </div>
      </div>
    );
  }

  const WeatherIcon = WEATHER_ICONS[weather.condition] ?? LuCloudSun;

  return (
    <div>
      <h3 className="text-sm font-semibold text-lightgray mb-3">현재 날씨</h3>
      <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-lineblack text-white">
        <WeatherIcon size={28} className="shrink-0" />
        <div>
          <p className="text-sm font-medium">
            {weather.city} {weather.temp}°C
          </p>
          <p className="text-xs text-lightgray">{weather.description}</p>
        </div>
      </div>
    </div>
  );
}
