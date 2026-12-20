export interface LocationOption {
  id: string;
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
  isPreset?: boolean;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  snowfall: number;
  weatherCode: number;
  time: string;
}

export interface HourlyPoint {
  time: string;
  hourLabel: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
}

export interface WeatherData {
  location: LocationOption;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  fetchedAt: string;
  timezone: string;
}

export type LayerLevel = 1 | 2 | 3 | 4 | 5;

export type ClothingIconName =
  | 'shirt'
  | 'layers'
  | 'shield'
  | 'footprints'
  | 'sparkles'
  | 'wind';

export interface ClothingItem {
  id: string;
  name: string;
  category: 'Base' | 'Mid' | 'Outer' | 'Footwear' | 'Accessories';
  reason: string;
  iconName: ClothingIconName;
}

export interface LayerPrediction {
  level: LayerLevel;
  title: string;
  recommendedLayersCount: number;
  summaryCountText: string;
  triggerReason: string;
  items: ClothingItem[];
  minEffectiveTemp6h: number;
  maxWind6h: number;
  tempDrop6h: number;
}

export type AlertSeverity = 'critical' | 'warning' | 'info' | 'positive';

export interface SurvivalAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  metricBadge: string;
  category: 'ice' | 'pipes' | 'battery' | 'sun' | 'wind' | 'snow' | 'clear';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}
