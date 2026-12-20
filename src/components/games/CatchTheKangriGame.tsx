import React, { useEffect, useRef, useState } from 'react';
import { Flame, Heart, Play, RotateCcw, Trophy } from 'lucide-react';
import { STORAGE_KEYS } from '../../utils/constants';

type FallingKind = 'kangri' | 'chai' | 'icicle';

interface FallingObject {
  x: number;
  y: number;
  speed: number;
  kind: FallingKind;
  radius: number;
}

const CANVAS_W = 540;
const CANVAS_H = 340;
const TRAY_W = 86;
const TRAY_H = 16;

function readHighScore(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KANGRI_HIGH_SCORE);
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

export const CatchTheKangriGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => readHighScore());
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameover'>('ready');

  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const trayXRef = useRef<number>((CANVAS_W - TRAY_W) / 2);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let currentScore = 0;
    let currentLives = 3;
    let items: FallingObject[] = [];
    let spawnTimer = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const drawKangri = (x: number, y: number) => {
      // Glowing ember aura
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.fill();

      // Wicker basket base
      ctx.beginPath();
      ctx.arc(x, y + 3, 11, 0, Math.PI);
      ctx.fillStyle = '#92400E';
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Basket handle arch
      ctx.beginPath();
      ctx.arc(x, y + 1, 11, Math.PI, 0);
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Glowing charcoal embers
      ctx.beginPath();
      ctx.arc(x, y + 1, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 1, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
      ctx.restore();
    };

    const drawNoonChai = (x: number, y: number) => {
      ctx.save();
      // Steam wisps
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 10);
      ctx.quadraticCurveTo(x - 6, y - 15, x - 2, y - 19);
      ctx.moveTo(x + 3, y - 10);
      ctx.quadraticCurveTo(x + 6, y - 15, x + 2, y - 19);
      ctx.stroke();

      // Cup body
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 10, y - 6, 20, 14, [2, 2, 7, 7]);
      ctx.fill();
      ctx.stroke();

      // Pink Noon Chai surface
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(x, y - 5, 8.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Handle
      ctx.beginPath();
      ctx.arc(x + 11, y + 1, 4, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawIcicle = (x: number, y: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 12);
      ctx.lineTo(x + 8, y - 12);
      ctx.lineTo(x, y + 14);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Highlight facet
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 10);
      ctx.lineTo(x, y + 8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    };

    const drawScene = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Crisp winter sky & subtle distant ridge inside canvas
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#F7F5F0');
      grad.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = 'rgba(15, 18, 22, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H);
      ctx.lineTo(0, CANVAS_H - 46);
      ctx.lineTo(120, CANVAS_H - 78);
      ctx.lineTo(250, CANVAS_H - 44);
      ctx.lineTo(395, CANVAS_H - 86);
      ctx.lineTo(540, CANVAS_H - 52);
      ctx.lineTo(540, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      // Falling items
      for (const item of items) {
        if (item.kind === 'kangri') drawKangri(item.x, item.y);
        else if (item.kind === 'chai') drawNoonChai(item.x, item.y);
        else drawIcicle(item.x, item.y);
      }

      // Catcher sled tray
      const tx = trayXRef.current;
      const ty = CANVAS_H - 28;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(tx, ty, TRAY_W, TRAY_H, 8);
      ctx.fill();

      // Warm accent bar on tray
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(tx + 10, ty + 3, TRAY_W - 20, 3, 2);
      ctx.fill();
    };

    if (gameState !== 'playing') {
      drawScene();
      return;
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Move tray via keyboard
      const moveSpeed = 370;
      if (keysRef.current.left) {
        trayXRef.current = Math.max(8, trayXRef.current - moveSpeed * dt);
      }
      if (keysRef.current.right) {
        trayXRef.current = Math.min(CANVAS_W - TRAY_W - 8, trayXRef.current + moveSpeed * dt);
      }

      // Spawn falling objects
      spawnTimer += dt;
      const spawnInterval = Math.max(0.42, 0.92 - currentScore * 0.0016);
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        const roll = Math.random();
        const kind: FallingKind =
          roll < 0.38 ? 'kangri' : roll < 0.68 ? 'chai' : 'icicle';
        const speedBoost = Math.min(130, currentScore * 0.35);
        items.push({
          x: 24 + Math.random() * (CANVAS_W - 48),
          y: -16,
          speed: (kind === 'icicle' ? 165 : 135) + Math.random() * 55 + speedBoost,
          kind,
          radius: 14,
        });
      }

      // Update positions & check collisions
      const trayTop = CANVAS_H - 28;
      const trayLeft = trayXRef.current;
      const trayRight = trayLeft + TRAY_W;

      const remaining: FallingObject[] = [];
      for (const item of items) {
        item.y += item.speed * dt;

        const hitsTray =
          item.y + item.radius >= trayTop &&
          item.y - item.radius <= trayTop + TRAY_H &&
          item.x + 8 >= trayLeft &&
          item.x - 8 <= trayRight;

        if (hitsTray) {
          if (item.kind === 'kangri') {
            currentScore += 15;
            setScore(currentScore);
          } else if (item.kind === 'chai') {
            currentScore += 10;
            setScore(currentScore);
          } else {
            currentLives -= 1;
            setLives(currentLives);
            if (currentLives <= 0) {
              setHighScore((prev) => {
                const next = Math.max(prev, currentScore);
                try {
                  localStorage.setItem(STORAGE_KEYS.KANGRI_HIGH_SCORE, String(next));
                } catch {
                  // Ignore storage errors
                }
                return next;
              });
              setGameState('gameover');
              drawScene();
              return;
            }
          }
          continue;
        }

        if (item.y < CANVAS_H + 24) {
          remaining.push(item);
        }
      }

      items = remaining;
      drawScene();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const localX = (e.clientX - rect.left) * scaleX;
    trayXRef.current = Math.max(
      8,
      Math.min(CANVAS_W - TRAY_W - 8, localX - TRAY_W / 2)
    );
  };

  const startGame = () => {
    setScore(0);
    setLives(3);
    trayXRef.current = (CANVAS_W - TRAY_W) / 2;
    setGameState('playing');
  };

  return (
    <div className="space-y-3">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/85 bg-white/70 px-4 py-2.5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
            <Flame className="h-4 w-4 text-amber-500" />
            <span>Warmth:</span>
            <span className="font-mono text-sm">{score}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <Trophy className="h-4 w-4 text-sky-600" />
            <span>Best:</span>
            <span className="font-mono text-sm text-[#0F172A]">{highScore}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3].map((idx) => (
            <Heart
              key={idx}
              className={`h-4 w-4 ${
                idx <= lives ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Canvas Playfield */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F7F5F0] shadow-inner">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="block w-full touch-none select-none cursor-ew-resize"
        />

        {gameState !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 backdrop-blur-sm p-6 text-center">
            <h3 className="text-lg font-extrabold text-[#0F172A]">
              {gameState === 'gameover' ? 'Out of Warmth!' : 'Catch the Kangri'}
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-600 leading-relaxed">
              {gameState === 'gameover'
                ? `Final warmth score: ${score}. Best record: ${highScore}.`
                : 'Catch glowing Kangris (+15) and steaming Noon Chai (+10) while dodging falling icicles. Move with Arrow keys, A/D, or drag.'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
            >
              {gameState === 'gameover' ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Play Again
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start Catching
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-[11px] text-slate-500">
        Controls: <span className="font-mono font-semibold">← / →</span>,{' '}
        <span className="font-mono font-semibold">A / D</span>, or move pointer/finger across the board.
      </p>
    </div>
  );
};
