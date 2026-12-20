export interface WeatherConditionInfo {
  label: string;
  shortLabel: string;
  isSnowing: boolean;
  isWet: boolean;
}

const WMO_CODE_MAP: Record<number, WeatherConditionInfo> = {
  0: { label: 'Clear Winter Sky', shortLabel: 'Clear', isSnowing: false, isWet: false },
  1: { label: 'Mainly Clear', shortLabel: 'Mostly Clear', isSnowing: false, isWet: false },
  2: { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', isSnowing: false, isWet: false },
  3: { label: 'Overcast Chill', shortLabel: 'Overcast', isSnowing: false, isWet: false },
  45: { label: 'Freezing Fog', shortLabel: 'Fog', isSnowing: false, isWet: true },
  48: { label: 'Depositing Rime Fog', shortLabel: 'Rime Fog', isSnowing: false, isWet: true },
  51: { label: 'Light Cold Drizzle', shortLabel: 'Light Drizzle', isSnowing: false, isWet: true },
  53: { label: 'Moderate Drizzle', shortLabel: 'Drizzle', isSnowing: false, isWet: true },
  55: { label: 'Dense Cold Drizzle', shortLabel: 'Heavy Drizzle', isSnowing: false, isWet: true },
  56: { label: 'Light Freezing Drizzle', shortLabel: 'Freezing Drizzle', isSnowing: false, isWet: true },
  57: { label: 'Dense Freezing Drizzle', shortLabel: 'Freezing Drizzle', isSnowing: false, isWet: true },
  61: { label: 'Slight Cold Rain', shortLabel: 'Light Rain', isSnowing: false, isWet: true },
  63: { label: 'Moderate Cold Rain', shortLabel: 'Rain', isSnowing: false, isWet: true },
  65: { label: 'Heavy Cold Rain', shortLabel: 'Heavy Rain', isSnowing: false, isWet: true },
  66: { label: 'Light Freezing Rain', shortLabel: 'Freezing Rain', isSnowing: false, isWet: true },
  67: { label: 'Heavy Freezing Rain', shortLabel: 'Freezing Rain', isSnowing: false, isWet: true },
  71: { label: 'Light Snowfall', shortLabel: 'Light Snow', isSnowing: true, isWet: true },
  73: { label: 'Moderate Snowfall', shortLabel: 'Snowfall', isSnowing: true, isWet: true },
  75: { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', isSnowing: true, isWet: true },
  77: { label: 'Snow Grains', shortLabel: 'Snow Grains', isSnowing: true, isWet: true },
  80: { label: 'Slight Rain Showers', shortLabel: 'Showers', isSnowing: false, isWet: true },
  81: { label: 'Moderate Rain Showers', shortLabel: 'Showers', isSnowing: false, isWet: true },
  82: { label: 'Violent Rain Showers', shortLabel: 'Heavy Showers', isSnowing: false, isWet: true },
  85: { label: 'Light Snow Showers', shortLabel: 'Snow Showers', isSnowing: true, isWet: true },
  86: { label: 'Heavy Snow Showers', shortLabel: 'Heavy Snow', isSnowing: true, isWet: true },
  95: { label: 'Winter Thunderstorm', shortLabel: 'Thunderstorm', isSnowing: false, isWet: true },
  96: { label: 'Thunderstorm with Hail', shortLabel: 'Hail Storm', isSnowing: true, isWet: true },
  99: { label: 'Heavy Hail Storm', shortLabel: 'Severe Hail', isSnowing: true, isWet: true },
};

export function getWeatherCondition(code: number): WeatherConditionInfo {
  return (
    WMO_CODE_MAP[code] ?? {
      label: 'Winter Conditions',
      shortLabel: 'Winter',
      isSnowing: false,
      isWet: false,
    }
  );
}
