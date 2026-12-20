import React from 'react';
import {
  CloudSnow,
  Droplets,
  MapPin,
  Snowflake,
  Thermometer,
  Wind,
} from 'lucide-react';
import { WeatherData } from '../types/weather';
import { getChillaiKalanStatus } from '../utils/chillaiKalan';
import { getWeatherCondition } from '../utils/weatherCodes';

interface HeroWeatherCardProps {
  weather: WeatherData;
}

function getBlackIceRiskLabel(
  temp: number,
  humidity: number,
  snowfall: number
): { label: string; toneClass: string } {
  if (temp <= 0 && (humidity >= 72 || snowfall > 0)) {
    return { label: 'High', toneClass: 'text-rose-700' };
  }
  if (temp <= 1.5 && humidity >= 75) {
    return { label: 'Moderate', toneClass: 'text-amber-700' };
  }
  return { label: 'Low', toneClass: 'text-emerald-700' };
}

export const HeroWeatherCard: React.FC<HeroWeatherCardProps> = ({ weather }) => {
  const { location, current, hourly } = weather;
  const condition = getWeatherCondition(current.weatherCode);
  const chillai = getChillaiKalanStatus();
  const blackIce = getBlackIceRiskLabel(
    current.temperature,
    current.humidity,
    current.snowfall
  );

  const nextPrecipProb = hourly[0]?.precipitationProbability ?? 0;

  return (
    <section
      aria-label="Current Weather Telemetry"
      className="glass-card rounded-3xl p-6 flex flex-col justify-between transition hover:shadow-glass-hover"
    >
      {/* Top Row: Location & Chillai Kalan Tracker */}
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-900" />
              <span>
                {[location.name, location.region, location.country]
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(', ')}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              {location.latitude.toFixed(2)}°N, {location.longitude.toFixed(2)}°E
            </p>
          </div>

          {/* Chillai Kalan Tracker Pill */}
          <div
            title={chillai.detail}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-slate-900/[0.05] px-3 py-1 text-[11px] font-bold text-[#0F172A]"
          >
            <Snowflake className="h-3.5 w-3.5 text-sky-600" />
            <span>{chillai.badgeText}</span>
          </div>
        </div>

        {/* Main Temperature Readout */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-start gap-1">
              <span className="font-mono text-6xl font-bold tracking-tighter text-[#0F172A] sm:text-7xl">
                {Math.round(current.temperature)}
              </span>
              <span className="mt-2 font-mono text-2xl font-semibold text-slate-500">
                °C
              </span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-700">
              {condition.label}
            </p>
          </div>

          <div className="rounded-2xl border border-white/90 bg-white/60 px-4 py-3 text-right">
            <div className="flex items-center justify-end gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Thermometer className="h-3.5 w-3.5 text-sky-600" />
              <span>Feels Like</span>
            </div>
            <div className="mt-0.5 font-mono text-2xl font-bold text-[#0F172A]">
              {current.apparentTemperature.toFixed(1)}°C
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Chill delta:{' '}
              <span className="font-mono font-semibold text-slate-700">
                {(current.apparentTemperature - current.temperature).toFixed(1)}°
              </span>
            </div>
          </div>
        </div>

        {/* Chillai Season Progress Subtle Strip */}
        <div className="mt-5 rounded-2xl border border-white/80 bg-white/45 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700">{chillai.phaseName}</span>
            <span className="text-slate-500">{chillai.detail}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-slate-900 transition-all duration-500"
              style={{ width: `${chillai.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Compact Vitals Row */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <VitalTile
          icon={<Wind className="h-4 w-4 text-slate-700" />}
          label="Wind Speed"
          value={`${current.windSpeed.toFixed(0)} km/h`}
        />
        <VitalTile
          icon={<Droplets className="h-4 w-4 text-sky-600" />}
          label="Humidity"
          value={`${Math.round(current.humidity)}%`}
        />
        <VitalTile
          icon={<CloudSnow className="h-4 w-4 text-indigo-600" />}
          label="Snow / Precip"
          value={
            current.snowfall > 0
              ? `${current.snowfall.toFixed(1)} cm`
              : `${nextPrecipProb}%`
          }
        />
        <VitalTile
          icon={<Snowflake className="h-4 w-4 text-slate-700" />}
          label="Black Ice Risk"
          value={blackIce.label}
          valueClass={blackIce.toneClass}
        />
      </div>
    </section>
  );
};

interface VitalTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}

const VitalTile: React.FC<VitalTileProps> = ({
  icon,
  label,
  value,
  valueClass = 'text-[#0F172A]',
}) => (
  <div className="rounded-2xl border border-white/85 bg-white/55 px-3 py-2.5">
    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
      {icon}
      <span className="truncate">{label}</span>
    </div>
    <div className={`mt-1 font-mono text-sm font-bold ${valueClass}`}>{value}</div>
  </div>
);
