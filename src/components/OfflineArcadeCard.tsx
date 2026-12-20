import React, { useEffect, useState } from 'react';
import { Flame, Gamepad2, Grid2X2, WifiOff, X } from 'lucide-react';
import { CatchTheKangriGame } from './games/CatchTheKangriGame';
import { NoonChaiMemoryGame } from './games/NoonChaiMemoryGame';

export type ArcadeGameId = 'kangri' | 'memory';

interface OfflineArcadeCardProps {
  onLaunchGame: (game: ArcadeGameId) => void;
}

export const OfflineArcadeCard: React.FC<OfflineArcadeCardProps> = ({ onLaunchGame }) => {
  return (
    <section
      aria-label="Offline Winter Arcade"
      className="glass-card rounded-3xl p-6 flex flex-col justify-between transition hover:shadow-glass-hover"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white">
            <Gamepad2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#0F172A]">
              Offline Winter Arcade
            </h2>
            <p className="text-xs text-slate-500">
              Zero-network mini-games for power cuts &amp; snowy evenings
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
          <WifiOff className="h-3 w-3" />
          100% Offline Ready
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onLaunchGame('kangri')}
          className="group flex items-start gap-3 rounded-2xl border border-white/90 bg-white/65 p-4 text-left transition hover:bg-white hover:shadow-sm"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition group-hover:scale-105">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0F172A]">
              Catch the Kangri
            </div>
            <p className="mt-0.5 text-xs leading-snug text-slate-600">
              Catch glowing Kangris &amp; steaming Noon Chai cups while dodging icicles.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onLaunchGame('memory')}
          className="group flex items-start gap-3 rounded-2xl border border-white/90 bg-white/65 p-4 text-left transition hover:bg-white hover:shadow-sm"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-pink-700 transition group-hover:scale-105">
            <Grid2X2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0F172A]">
              Noon Chai Memory Match
            </div>
            <p className="mt-0.5 text-xs leading-snug text-slate-600">
              Fast, cozy 4×4 winter tile puzzle with local best-move tracking.
            </p>
          </div>
        </button>
      </div>
    </section>
  );
};

interface ArcadeModalProps {
  initialGame: ArcadeGameId | null;
  onClose: () => void;
}

export const ArcadeModal: React.FC<ArcadeModalProps> = ({ initialGame, onClose }) => {
  const [activeGame, setActiveGame] = useState<ArcadeGameId>(initialGame ?? 'kangri');

  useEffect(() => {
    if (initialGame) {
      setActiveGame(initialGame);
    }
  }, [initialGame]);

  if (!initialGame) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Offline Winter Arcade Modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
    >
      <div className="glass-card-strong w-full max-w-xl rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveGame('kangri')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeGame === 'kangri'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white/70 text-slate-700 hover:bg-white'
              }`}
            >
              Catch the Kangri
            </button>
            <button
              type="button"
              onClick={() => setActiveGame('memory')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeGame === 'memory'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white/70 text-slate-700 hover:bg-white'
              }`}
            >
              Noon Chai Memory
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close arcade modal"
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          {activeGame === 'kangri' ? <CatchTheKangriGame /> : <NoonChaiMemoryGame />}
        </div>
      </div>
    </div>
  );
};
