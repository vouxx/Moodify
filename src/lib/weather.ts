export interface WeatherData {
  condition: WeatherCondition;
  temp: number;
  description: string;
  icon: string;
  city: string;
}

export type WeatherCondition =
  | "clear"
  | "clouds"
  | "rain"
  | "drizzle"
  | "thunderstorm"
  | "snow"
  | "mist";

export async function getWeatherByCoords(
  lat: number,
  lon: number
): Promise<WeatherData> {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) throw new Error("OPENWEATHERMAP_API_KEY not configured");
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=kr`,
    { signal: AbortSignal.timeout(5000) }
  );

  if (!res.ok) throw new Error("Failed to fetch weather");

  const data = await res.json();
  const main = data.weather[0].main.toLowerCase();

  let condition: WeatherCondition = "clear";
  if (main.includes("cloud")) condition = "clouds";
  else if (main.includes("rain")) condition = "rain";
  else if (main.includes("drizzle")) condition = "drizzle";
  else if (main.includes("thunder")) condition = "thunderstorm";
  else if (main.includes("snow")) condition = "snow";
  else if (["mist", "fog", "haze", "smoke"].some((w) => main.includes(w)))
    condition = "mist";

  return {
    condition,
    temp: Math.round(data.main.temp),
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    city: data.name,
  };
}
