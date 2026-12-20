import React, { useEffect, useState } from 'react';
import { Check, Coffee, Flame, Leaf, Mountain, RotateCcw, Snowflake, Sparkles, Trees, Trophy } from 'lucide-react';
import { STORAGE_KEYS } from '../../utils/constants';

type SymbolKey =
  | 'kangri'
  | 'chai'
  | 'snowflake'
  | 'pine'
  | 'chinar'
  | 'peak'
  | 'lantern'
  | 'ember';

interface CardItem {
  uid: number;
  symbol: SymbolKey;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const SYMBOL_DEFS: { symbol: SymbolKey; label: string }[] = [
  { symbol: 'kangri', label: 'Kangri' },
  { symbol: 'chai', label: 'Noon Chai' },
  { symbol: 'snowflake', label: 'Snowflake' },
  { symbol: 'pine', label: 'Pine' },
  { symbol: 'chinar', label: 'Chinar' },
  { symbol: 'peak', label: 'Peak' },
  { symbol: 'lantern', label: 'Lantern' },
  { symbol: 'ember', label: 'Ember' },
];

function createDeck(): CardItem[] {
  const doubled = [...SYMBOL_DEFS, ...SYMBOL_DEFS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((entry, idx) => ({
    uid: idx,
    symbol: entry.symbol,
    label: entry.label,
    flipped: false,
    matched: false,
  }));
}

function readBestMoves(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEMORY_BEST_MOVES);
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function renderSymbolIcon(symbol: SymbolKey) {
  switch (symbol) {
    case 'kangri':
      return <Flame className="h-6 w-6 text-amber-600" />;
    case 'chai':
      return <Coffee className="h-6 w-6 text-pink-600" />;
    case 'snowflake':
      return <Snowflake className="h-6 w-6 text-sky-600" />;
    case 'pine':
      return <Trees className="h-6 w-6 text-emerald-700" />;
    case 'chinar':
      return <Leaf className="h-6 w-6 text-orange-600" />;
    case 'peak':
      return <Mountain className="h-6 w-6 text-slate-800" />;
    case 'lantern':
      return <Sparkles className="h-6 w-6 text-violet-600" />;
    case 'ember':
    default:
      return <Flame className="h-6 w-6 text-rose-600" />;
  }
}

export const NoonChaiMemoryGame: React.FC = () => {
  const [cards, setCards] = useState<CardItem[]>(() => createDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(() => readBestMoves());
  const [locked, setLocked] = useState(false);

  const matchedCount = cards.filter((c) => c.matched).length / 2;
  const isComplete = matchedCount === SYMBOL_DEFS.length;

  useEffect(() => {
    if (!isComplete || moves === 0) return;
    setBestMoves((prev) => {
      const next = prev === null ? moves : Math.min(prev, moves);
      try {
        localStorage.setItem(STORAGE_KEYS.MEMORY_BEST_MOVES, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [isComplete, moves]);

  const handleFlip = (idx: number) => {
    if (locked) return;
    const card = cards[idx];
    if (!card || card.flipped || card.matched) return;

    const updated = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedIndices, idx];
    setCards(updated);
    setSelectedIndices(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstIdx, secondIdx] = nextSelected;
      const first = updated[firstIdx];
      const second = updated[secondIdx];

      if (first.symbol === second.symbol) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
            )
          );
          setSelectedIndices([]);
          setLocked(false);
        }, 280);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, flipped: false } : c
            )
          );
          setSelectedIndices([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const resetGame = () => {
    setCards(createDeck());
    setSelectedIndices([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="space-y-3">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/85 bg-white/70 px-4 py-2.5">
        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="text-slate-700">
            Moves: <span className="font-mono text-sm text-[#0F172A]">{moves}</span>
          </span>
          <span className="text-slate-700">
            Pairs:{' '}
            <span className="font-mono text-sm text-[#0F172A]">
              {matchedCount}/{SYMBOL_DEFS.length}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-slate-600">
            <Trophy className="h-3.5 w-3.5 text-sky-600" />
            Best:{' '}
            <span className="font-mono text-sm text-[#0F172A]">
              {bestMoves !== null ? `${bestMoves}` : '--'}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/5 px-3 py-1.5 text-xs font-bold text-[#0F172A] transition hover:bg-slate-900/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* 4x4 Grid */}
      <div className="grid grid-cols-4 gap-2.5">
        {cards.map((card, idx) => {
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              disabled={revealed || locked}
              aria-label={revealed ? card.label : 'Hidden winter tile'}
              className={`group relative flex h-20 flex-col items-center justify-center rounded-2xl border transition-all duration-200 ${
                card.matched
                  ? 'border-emerald-300 bg-emerald-50/85 shadow-sm'
                  : revealed
                    ? 'border-slate-300 bg-white shadow-sm'
                    : 'border-white/90 bg-[#0F172A] text-white hover:bg-slate-800 shadow-sm'
              }`}
            >
              {revealed ? (
                <>
                  {renderSymbolIcon(card.symbol)}
                  <span className="mt-1 text-[10px] font-bold text-slate-700">
                    {card.label}
                  </span>
                  {card.matched && (
                    <Check className="absolute right-1.5 top-1.5 h-3 w-3 text-emerald-600" />
                  )}
                </>
              ) : (
                <Snowflake className="h-5 w-5 text-white/40 transition group-hover:text-sky-300" />
              )}
            </button>
          );
        })}
      </div>

      {isComplete && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/85 px-4 py-3 text-xs">
          <div>
            <span className="font-extrabold text-emerald-900">
              All 8 winter pairs matched in {moves} moves!
            </span>
            <p className="text-emerald-700">
              Warm Noon Chai &amp; Kangri set complete.
            </p>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="rounded-xl bg-emerald-700 px-3 py-1.5 font-bold text-white transition hover:bg-emerald-800"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};
