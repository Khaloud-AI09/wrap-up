import { SurvivalAlert, WeatherData } from '../types/weather';

/**
 * Generates actionable winter survival alerts from real-time Open-Meteo thresholds.
 */
export function computeSurvivalAlerts(weather: WeatherData): SurvivalAlert[] {
  const { current, hourly } = weather;
  const alerts: SurvivalAlert[] = [];

  const next24h = hourly.slice(0, 24);
  const overnightTemps = next24h.map((h) => h.temperature);
  const min24hTemp = overnightTemps.length > 0 ? Math.min(...overnightTemps) : current.temperature;
  const maxWind24h =
    next24h.length > 0 ? Math.max(...next24h.map((h) => h.windSpeed)) : current.windSpeed;
  const maxPrecip24h =
    next24h.length > 0
      ? Math.max(...next24h.map((h) => h.precipitationProbability))
      : 0;

  // 1. Black Ice Warning: temp <= 1°C & high humidity (>= 75%) or wet/snow
  if (current.temperature <= 1 && (current.humidity >= 75 || current.snowfall > 0 || maxPrecip24h >= 50)) {
    alerts.push({
      id: 'black-ice',
      severity: current.temperature <= -1 ? 'critical' : 'warning',
      title: 'Black Ice Warning',
      description:
        'Sub-1°C surface air combined with dampness creates invisible glaze ice on shaded roads, bridges, and steps.',
      metricBadge: `${current.temperature.toFixed(1)}°C • ${current.humidity}% RH`,
      category: 'ice',
    });
  }

  // 2. Pipe Freeze Risk: overnight low < -3°C
  if (min24hTemp < -3) {
    alerts.push({
      id: 'pipe-freeze',
      severity: min24hTemp <= -6 ? 'critical' : 'warning',
      title: 'Pipe Freeze Risk',
      description:
        'Forecast dip below -3°C risks water line expansion. Insulate exposed outdoor taps and leave indoor taps at a slow drip overnight.',
      metricBadge: `Low ${min24hTemp.toFixed(1)}°C`,
      category: 'pipes',
    });
  }

  // 3. Cold-Snap Battery Warning: current or min temp <= -2°C or apparent <= -5°C
  if (current.temperature <= -2 || min24hTemp <= -2 || current.apparentTemperature <= -5) {
    alerts.push({
      id: 'battery-drain',
      severity: 'info',
      title: 'Cold-Snap Battery Warning',
      description:
        'Lithium-ion batteries lose 20–40% capacity below freezing. Keep phones and power banks inside an inner jacket pocket.',
      metricBadge: `Feels ${current.apparentTemperature.toFixed(1)}°C`,
      category: 'battery',
    });
  }

  // 4. Heavy Snowfall / Accumulation Alert
  if (current.snowfall >= 0.5) {
    alerts.push({
      id: 'active-snow',
      severity: current.snowfall >= 2 ? 'critical' : 'warning',
      title: 'Active Snowfall Advisory',
      description:
        'Reduced visibility and slick traction expected. Allow extra braking distance and prioritize waterproof outer gear.',
      metricBadge: `${current.snowfall.toFixed(1)} cm/h`,
      category: 'snow',
    });
  }

  // 5. High Wind Chill Advisory
  if (maxWind24h >= 22 && min24hTemp <= 2) {
    alerts.push({
      id: 'wind-chill',
      severity: 'warning',
      title: 'High Wind Chill Gusts',
      description:
        'Strong mountain gusts accelerate convective heat loss. Seal collar cuffs and avoid prolonged exposed commutes.',
      metricBadge: `Gusts ${maxWind24h.toFixed(0)} km/h`,
      category: 'wind',
    });
  }

  // 6. Golden Sun Window (warmest hour in upcoming 24h)
  if (next24h.length > 0) {
    const warmest = next24h.reduce((best, point) =>
      point.temperature > best.temperature ? point : best
    );
    alerts.push({
      id: 'golden-sun',
      severity: 'positive',
      title: 'Golden Sun Window',
      description: `Warmest window peaks around ${warmest.hourLabel} (${warmest.temperature.toFixed(1)}°C, feels like ${warmest.apparentTemperature.toFixed(1)}°C). Ideal time for errands or airing rooms.`,
      metricBadge: `${warmest.hourLabel} • ${warmest.temperature.toFixed(1)}°C`,
      category: 'sun',
    });
  }

  // Baseline calm note if no hazard alerts triggered
  if (alerts.length <= 1) {
    alerts.unshift({
      id: 'clear-baseline',
      severity: 'info',
      title: 'Stable Winter Conditions',
      description:
        'No severe freeze, black-ice, or wind-chill hazards detected in the immediate window. Continue monitoring evening drops.',
      metricBadge: `${current.temperature.toFixed(1)}°C`,
      category: 'clear',
    });
  }

  return alerts;
}
