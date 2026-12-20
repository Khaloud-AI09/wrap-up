import React from 'react';
import {
  CheckCircle2,
  Cpu,
  Footprints,
  Layers,
  Shield,
  Shirt,
  Sparkles,
  Wind,
} from 'lucide-react';
import { ClothingIconName, LayerLevel, LayerPrediction } from '../types/weather';

interface LayerOMeterCardProps {
  prediction: LayerPrediction;
}

const LEVEL_SEGMENTS: { level: LayerLevel; label: string; colorClass: string }[] = [
  { level: 1, label: 'L1', colorClass: 'bg-emerald-500' },
  { level: 2, label: 'L2', colorClass: 'bg-sky-500' },
  { level: 3, label: 'L3', colorClass: 'bg-indigo-500' },
  { level: 4, label: 'L4', colorClass: 'bg-amber-600' },
  { level: 5, label: 'L5', colorClass: 'bg-rose-600' },
];

function renderClothingIcon(name: ClothingIconName) {
  switch (name) {
    case 'shirt':
      return <Shirt className="h-4 w-4 text-sky-700" />;
    case 'layers':
      return <Layers className="h-4 w-4 text-indigo-700" />;
    case 'shield':
      return <Shield className="h-4 w-4 text-slate-900" />;
    case 'footprints':
      return <Footprints className="h-4 w-4 text-amber-700" />;
    case 'wind':
      return <Wind className="h-4 w-4 text-teal-700" />;
    case 'sparkles':
    default:
      return <Sparkles className="h-4 w-4 text-violet-700" />;
  }
}

export const LayerOMeterCard: React.FC<LayerOMeterCardProps> = ({ prediction }) => {
  const meterPercent = (prediction.level / 5) * 100;

  return (
    <section
      aria-label="Predictive Layer-O-Meter"
      className="glass-card rounded-3xl p-6 flex flex-col justify-between transition hover:shadow-glass-hover"
    >
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <Cpu className="h-3.5 w-3.5 text-sky-600" />
              <span>Autonomous Layer-O-Meter</span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
              Level {prediction.level} — {prediction.title}
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0F172A] px-3.5 py-2 text-right text-white shadow-sm">
            <div className="font-mono text-xs font-semibold text-sky-300">
              LEVEL {prediction.level} / 5
            </div>
            <div className="text-xs font-bold">{prediction.summaryCountText}</div>
          </div>
        </div>

        {/* Sleek Horizontal Gradient Progress Meter (Read-Only) */}
        <div className="mt-5">
          <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-900/10 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 via-60% to-rose-600 transition-all duration-700 ease-out"
              style={{ width: `${meterPercent}%` }}
            />
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1 text-center">
            {LEVEL_SEGMENTS.map((seg) => {
              const active = seg.level === prediction.level;
              const passed = seg.level <= prediction.level;
              return (
                <div
                  key={seg.level}
                  className={`rounded-lg py-1 font-mono text-[11px] font-semibold transition ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : passed
                        ? 'text-slate-700'
                        : 'text-slate-400'
                  }`}
                >
                  {seg.label}
                  {active ? ' • Active' : ''}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Meteorological Trigger Banner */}
        <div className="mt-4 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
              Why the system recommends this
            </span>
            <span className="font-mono text-[11px] font-semibold text-sky-800">
              6h Min Feels: {prediction.minEffectiveTemp6h}°C • Max Wind:{' '}
              {prediction.maxWind6h} km/h
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {prediction.triggerReason}
          </p>
        </div>

        {/* Exact Itemized Clothing Checklist */}
        <div className="mt-4">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Predicted Gear Checklist ({prediction.items.length} Items)
          </h3>
          <ul className="space-y-2">
            {prediction.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-3 rounded-2xl border border-white/85 bg-white/60 px-3.5 py-2.5 transition hover:bg-white/80"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                  {renderClothingIcon(item.iconName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                      {item.name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    {item.reason}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
