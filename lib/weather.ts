import { cities, type City } from './cities';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/** Revalidate every 15 minutes: the pages stay static, the data stays fresh. */
export const REVALIDATE_SECONDS = 900;

export type Current = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  code: number;
  isDay: boolean;
  updatedAt: string;
};

export type Hour = { time: string; temperature: number; code: number };
export type Air = { pm25: number | null; pm10: number | null; europeanAqi: number | null };
export type Snapshot = { current: Current; hours: Hour[]; air: Air };

type WeatherResponse = {
  current?: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly?: { time: string[]; temperature_2m: number[]; weather_code: number[] };
};

type AirResponse = {
  current?: { pm2_5: number | null; pm10: number | null; european_aqi: number | null };
};

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getSnapshot(city: City): Promise<Snapshot | null> {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    hourly: 'temperature_2m,weather_code',
    forecast_days: '1',
    timezone: 'Africa/Cairo',
  });

  const [weather, air] = await Promise.all([
    getJson<WeatherResponse>(`${WEATHER_URL}?${params.toString()}`),
    getJson<AirResponse>(
      `${AIR_URL}?latitude=${city.lat}&longitude=${city.lon}&current=pm2_5,pm10,european_aqi&timezone=Africa/Cairo`,
    ),
  ]);

  if (!weather?.current) return null;

  const times = weather.hourly?.time ?? [];
  const nowIndex = times.findIndex((t) => new Date(t).getTime() >= Date.now());
  const start = nowIndex < 0 ? 0 : nowIndex;
  const hours: Hour[] = times.slice(start, start + 8).map((time, i) => ({
    time,
    temperature: weather.hourly?.temperature_2m?.[start + i] ?? 0,
    code: weather.hourly?.weather_code?.[start + i] ?? 0,
  }));

  return {
    current: {
      temperature: weather.current.temperature_2m,
      feelsLike: weather.current.apparent_temperature,
      humidity: weather.current.relative_humidity_2m,
      wind: weather.current.wind_speed_10m,
      code: weather.current.weather_code,
      isDay: weather.current.is_day === 1,
      updatedAt: new Date().toISOString(),
    },
    hours,
    air: {
      pm25: air?.current?.pm2_5 ?? null,
      pm10: air?.current?.pm10 ?? null,
      europeanAqi: air?.current?.european_aqi ?? null,
    },
  };
}

export async function getAllSnapshots(): Promise<Array<{ city: City; snapshot: Snapshot | null }>> {
  return Promise.all(cities.map(async (city) => ({ city, snapshot: await getSnapshot(city) })));
}

export function describe(code: number): { label: string; icon: string } {
  const map: Record<number, [string, string]> = {
    0: ['Clear sky', '☀️'],
    1: ['Mostly clear', '🌤️'],
    2: ['Partly cloudy', '⛅'],
    3: ['Overcast', '☁️'],
    45: ['Fog', '🌫️'],
    48: ['Freezing fog', '🌫️'],
    51: ['Light drizzle', '🌦️'],
    53: ['Drizzle', '🌦️'],
    55: ['Heavy drizzle', '🌦️'],
    61: ['Light rain', '🌧️'],
    63: ['Rain', '🌧️'],
    65: ['Heavy rain', '🌧️'],
    71: ['Light snow', '🌨️'],
    80: ['Rain showers', '🌦️'],
    81: ['Showers', '🌧️'],
    95: ['Thunderstorm', '⛈️'],
  };
  const hit = map[code] ?? ['Mixed weather', '🌡️'];
  return { label: hit[0], icon: hit[1] };
}

export function aqiLabel(aqi: number | null): { label: string; tone: string } {
  if (aqi == null) return { label: 'No reading', tone: 'muted' };
  if (aqi <= 20) return { label: 'Good', tone: 'good' };
  if (aqi <= 40) return { label: 'Fair', tone: 'fair' };
  if (aqi <= 60) return { label: 'Moderate', tone: 'moderate' };
  if (aqi <= 80) return { label: 'Poor', tone: 'poor' };
  return { label: 'Very poor', tone: 'bad' };
}
