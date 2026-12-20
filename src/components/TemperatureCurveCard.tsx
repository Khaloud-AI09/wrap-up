import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity } from 'lucide-react';
import { HourlyPoint } from '../types/weather';

interface TemperatureCurveCardProps {
  hourly: HourlyPoint[];
}

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: HourlyPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

const GlassChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;

  return (
    <div className="glass-card-strong rounded-2xl px-3.5 py-2.5 text-xs">
      <div className="font-mono font-bold text-[#0F172A]">{label}</div>
      <div className="mt-1.5 space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-[#0F172A]" />
            Temp
          </span>
          <span className="font-mono font-bold text-[#0F172A]">
            {point ? `${point.temperature.toFixed(1)}°C` : '--'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-sky-600" />
            Feels Like
          </span>
          <span className="font-mono font-bold text-sky-700">
            {point ? `${point.apparentTemperature.toFixed(1)}°C` : '--'}
          </span>
        </div>
        {point && (
          <div className="mt-1 border-t border-slate-200/70 pt-1 text-[11px] text-slate-500 font-mono">
            Wind {point.windSpeed.toFixed(0)} km/h • Precip {point.precipitationProbability}%
          </div>
        )}
      </div>
    </div>
  );
};

export const TemperatureCurveCard: React.FC<TemperatureCurveCardProps> = ({ hourly }) => {
  const chartData = hourly.slice(0, 24);
  const temps = chartData.flatMap((h) => [h.temperature, h.apparentTemperature]);
  const minVal = temps.length ? Math.floor(Math.min(...temps) - 2) : -10;
  const maxVal = temps.length ? Math.ceil(Math.max(...temps) + 2) : 10;

  return (
    <section
      aria-label="24-Hour Comfort and Cold Curve"
      className="glass-card rounded-3xl p-6 flex flex-col justify-between transition hover:shadow-glass-hover"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#0F172A]">
              24-Hour Comfort &amp; Cold Curve
            </h2>
            <p className="text-xs text-slate-500">
              Air temperature vs. wind-adjusted feels-like telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
            Temp (°C)
          </span>
          <span className="inline-flex items-center gap-1.5 text-sky-700">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
            Feels Like (°C)
          </span>
        </div>
      </div>

      <div className="mt-5 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F172A" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#0F172A" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284C7" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15, 23, 42, 0.08)" />
            <XAxis
              dataKey="hourLabel"
              interval={3}
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'rgba(15, 23, 42, 0.12)' }}
              tickLine={false}
            />
            <YAxis
              domain={[minVal, maxVal]}
              tickFormatter={(v) => `${v}°`}
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<GlassChartTooltip />} />
            <ReferenceLine
              y={0}
              stroke="#0284C7"
              strokeDasharray="4 4"
              strokeOpacity={0.55}
              label={{
                value: '0°C Freeze',
                position: 'insideTopRight',
                fill: '#0369A1',
                fontSize: 10,
                fontFamily: 'JetBrains Mono',
              }}
            />
            <Area
              type="monotone"
              dataKey="temperature"
              name="Temperature"
              stroke="#0F172A"
              strokeWidth={2.4}
              fill="url(#tempGradient)"
              activeDot={{ r: 5, fill: '#0F172A', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="apparentTemperature"
              name="Feels Like"
              stroke="#0284C7"
              strokeWidth={2}
              strokeDasharray="5 3"
              fill="url(#feelsGradient)"
              activeDot={{ r: 4.5, fill: '#0284C7', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
