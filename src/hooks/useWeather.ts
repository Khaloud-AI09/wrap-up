import { useCallback, useEffect, useState } from 'react';
import { LocationOption, WeatherData } from '../types/weather';
import { DEFAULT_LOCATION } from '../utils/constants';
import {
  fetchWeatherForLocation,
  getAnyCachedWeather,
  getCachedWeather,
  loadActiveLocation,
  saveActiveLocation,
} from '../services/weatherService';
import { useOnlineStatus } from './useOnlineStatus';

interface UseWeatherResult {
  location: LocationOption;
  weather: WeatherData | null;
  loading: boolean;
  isOffline: boolean;
  isCachedFallback: boolean;
  error: string | null;
  selectLocation: (loc: LocationOption) => void;
  refresh: () => void;
}

export function useWeather(): UseWeatherResult {
  const isOnline = useOnlineStatus();
  const [location, setLocation] = useState<LocationOption>(() =>
    loadActiveLocation(DEFAULT_LOCATION)
  );
  const [weather, setWeather] = useState<WeatherData | null>(() =>
    getCachedWeather(loadActiveLocation(DEFAULT_LOCATION).id)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [isCachedFallback, setIsCachedFallback] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const selectLocation = useCallback((loc: LocationOption) => {
    setLocation(loc);
    saveActiveLocation(loc);
    const cached = getCachedWeather(loc.id);
    if (cached) {
      setWeather(cached);
    }
  }, []);

  const refresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      const cached = getCachedWeather(location.id);
      if (cached) {
        setWeather(cached);
      }

      if (!navigator.onLine) {
        if (!cancelled) {
          if (cached) {
            setIsCachedFallback(true);
            setError(null);
          } else {
            const anyCached = getAnyCachedWeather();
            if (anyCached) {
              setWeather(anyCached);
              setIsCachedFallback(true);
              setError(`Offline: showing last cached forecast for ${anyCached.location.name}.`);
            } else {
              setError('You are offline and no cached weather data is available yet.');
            }
          }
          setLoading(false);
        }
        return;
      }

      setLoading(!cached);
      setError(null);

      try {
        const fresh = await fetchWeatherForLocation(location, controller.signal);
        if (!cancelled) {
          setWeather(fresh);
          setIsCachedFallback(false);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        if (cached) {
          setWeather(cached);
          setIsCachedFallback(true);
          setError(null);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch live weather telemetry. Please retry.'
          );
        }
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [location, isOnline, refreshTick]);

  return {
    location,
    weather,
    loading,
    isOffline: !isOnline || isCachedFallback,
    isCachedFallback,
    error,
    selectLocation,
    refresh,
  };
}
