import { HourlyPoint, LocationOption, WeatherData } from '../types/weather';
import { STORAGE_KEYS } from '../utils/constants';

interface OpenMeteoForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    snowfall: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    precipitation_probability: number[];
  };
}

interface OpenMeteoGeocodeResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface OpenMeteoGeocodeResponse {
  results?: OpenMeteoGeocodeResult[];
}

interface CacheEntry {
  data: WeatherData;
}

type WeatherCacheMap = Record<string, CacheEntry>;

function formatHourLabel(isoTime: string): string {
  // isoTime looks like "2026-12-20T14:00"
  const parts = isoTime.split('T');
  if (parts.length < 2) return isoTime;
  return parts[1].slice(0, 5);
}

export async function fetchWeatherForLocation(
  location: LocationOption,
  signal?: AbortSignal
): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', location.latitude.toFixed(4));
  url.searchParams.set('longitude', location.longitude.toFixed(4));
  url.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,snowfall,weather_code'
  );
  url.searchParams.set(
    'hourly',
    'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation_probability'
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '2');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Weather API responded with status ${response.status}`);
  }

  const raw: OpenMeteoForecastResponse = await response.json();

  // Slice 24 hourly points starting from the current hour index
  const currentHourPrefix = raw.current.time.slice(0, 13); // "YYYY-MM-DDTHH"
  let startIndex = raw.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIndex < 0) startIndex = 0;

  const hourly: HourlyPoint[] = raw.hourly.time
    .slice(startIndex, startIndex + 24)
    .map((time, idx) => {
      const i = startIndex + idx;
      return {
        time,
        hourLabel: idx === 0 ? 'Now' : formatHourLabel(time),
        temperature: raw.hourly.temperature_2m[i] ?? raw.current.temperature_2m,
        apparentTemperature:
          raw.hourly.apparent_temperature[i] ?? raw.current.apparent_temperature,
        humidity: raw.hourly.relative_humidity_2m[i] ?? raw.current.relative_humidity_2m,
        windSpeed: raw.hourly.wind_speed_10m[i] ?? raw.current.wind_speed_10m,
        precipitationProbability: raw.hourly.precipitation_probability?.[i] ?? 0,
      };
    });

  const weatherData: WeatherData = {
    location,
    current: {
      temperature: raw.current.temperature_2m,
      apparentTemperature: raw.current.apparent_temperature,
      humidity: raw.current.relative_humidity_2m,
      windSpeed: raw.current.wind_speed_10m,
      snowfall: raw.current.snowfall,
      weatherCode: raw.current.weather_code,
      time: raw.current.time,
    },
    hourly,
    fetchedAt: new Date().toISOString(),
    timezone: raw.timezone,
  };

  saveWeatherToCache(weatherData);
  return weatherData;
}

export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<LocationOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Geocoding API responded with status ${response.status}`);
  }

  const data: OpenMeteoGeocodeResponse = await response.json();
  return (data.results ?? []).map((item) => ({
    id: `geo-${item.id}`,
    name: item.name,
    region: item.admin1,
    country: item.country,
    latitude: Number(item.latitude.toFixed(4)),
    longitude: Number(item.longitude.toFixed(4)),
  }));
}

function readCacheMap(): WeatherCacheMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEATHER_CACHE);
    if (!raw) return {};
    return JSON.parse(raw) as WeatherCacheMap;
  } catch {
    return {};
  }
}

export function saveWeatherToCache(data: WeatherData): void {
  try {
    const map = readCacheMap();
    map[data.location.id] = { data };
    // Keep cache compact (max 10 locations)
    const keys = Object.keys(map);
    if (keys.length > 10) {
      const oldestKey = keys[0];
      if (oldestKey && oldestKey !== data.location.id) {
        delete map[oldestKey];
      }
    }
    localStorage.setItem(STORAGE_KEYS.WEATHER_CACHE, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedWeather(locationId: string): WeatherData | null {
  const map = readCacheMap();
  return map[locationId]?.data ?? null;
}

export function getAnyCachedWeather(): WeatherData | null {
  const map = readCacheMap();
  const entries = Object.values(map);
  if (entries.length === 0) return null;
  entries.sort(
    (a, b) => new Date(b.data.fetchedAt).getTime() - new Date(a.data.fetchedAt).getTime()
  );
  return entries[0]?.data ?? null;
}

export function saveActiveLocation(location: LocationOption): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_LOCATION, JSON.stringify(location));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveLocation(fallback: LocationOption): LocationOption {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_LOCATION);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as LocationOption;
    if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
      return parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}
