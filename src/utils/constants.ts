import { LocationOption } from '../types/weather';

export const PRESET_LOCATIONS: LocationOption[] = [
  {
    id: 'badgam',
    name: 'Badgam',
    region: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.01,
    longitude: 74.72,
    isPreset: true,
  },
  {
    id: 'srinagar',
    name: 'Srinagar',
    region: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.08,
    longitude: 74.79,
    isPreset: true,
  },
  {
    id: 'gulmarg',
    name: 'Gulmarg',
    region: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.05,
    longitude: 74.38,
    isPreset: true,
  },
  {
    id: 'pahalgam',
    name: 'Pahalgam',
    region: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.01,
    longitude: 75.31,
    isPreset: true,
  },
];

export const DEFAULT_LOCATION: LocationOption = PRESET_LOCATIONS[1]; // Srinagar

export const STORAGE_KEYS = {
  WEATHER_CACHE: 'wrapup_weather_cache_v1',
  ACTIVE_LOCATION: 'wrapup_active_location_v1',
  KANGRI_HIGH_SCORE: 'wrapup_kangri_highscore_v1',
  MEMORY_BEST_MOVES: 'wrapup_memory_best_moves_v1',
} as const;
