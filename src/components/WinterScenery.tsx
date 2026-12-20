import React, { useEffect, useMemo, useRef, useState } from 'react';

interface TreeSpec { id: string; x: number; baseY: number; height: number; width: number; tiers: number; foliageColor: string; foliageShadow: string; opacity?: number }
const D = { foliageColor: '#697D80', foliageShadow: '#5C7073' };
const DISTANT_TREES: TreeSpec[] = [
  { id: 'd1', x: 75, baseY: 325, height: 155, width: 72, tiers: 4, opacity: 0.48, ...D }, { id: 'd2', x: 215, baseY: 330, height: 135, width: 64, tiers: 4, opacity: 0.42, ...D },
  { id: 'd3', x: 425, baseY: 334, height: 145, width: 68, tiers: 4, opacity: 0.44, ...D }, { id: 'd4', x: 650, baseY: 336, height: 125, width: 58, tiers: 3, opacity: 0.36, ...D },
  { id: 'd5', x: 865, baseY: 334, height: 142, width: 66, tiers: 4, opacity: 0.4, ...D }, { id: 'd6', x: 1095, baseY: 330, height: 150, width: 70, tiers: 4, opacity: 0.46, ...D },
  { id: 'd7', x: 1320, baseY: 326, height: 160, width: 74, tiers: 4, opacity: 0.48, ...D },
];
const FOREGROUND_TREES: TreeSpec[] = [
  { id: 'f1', x: 38, baseY: 356, height: 220, width: 102, tiers: 5, foliageColor: '#3E5256', foliageShadow: '#35474B' },
  { id: 'f2', x: 128, baseY: 358, height: 175, width: 84, tiers: 4, foliageColor: '#4B6063', foliageShadow: '#405356' },
  { id: 'f3', x: 245, baseY: 360, height: 198, width: 92, tiers: 5, foliageColor: '#42565A', foliageShadow: '#384A4E' },
  { id: 'f4', x: 355, baseY: 364, height: 148, width: 74, tiers: 4, foliageColor: '#4B6063', foliageShadow: '#405356' },
  { id: 'f5', x: 520, baseY: 366, height: 132, width: 68, tiers: 4, foliageColor: '#455A5E', foliageShadow: '#3B4E52' },
  { id: 'f6', x: 745, baseY: 366, height: 138, width: 70, tiers: 4, foliageColor: '#4B6063', foliageShadow: '#405356' },
  { id: 'f7', x: 965, baseY: 362, height: 168, width: 80, tiers: 4, foliageColor: '#42565A', foliageShadow: '#384A4E' },
  { id: 'f8', x: 1125, baseY: 360, height: 205, width: 96, tiers: 5, foliageColor: '#3E5256', foliageShadow: '#35474B' },
  { id: 'f9', x: 1255, baseY: 358, height: 182, width: 86, tiers: 4, foliageColor: '#4B6063', foliageShadow: '#405356' },
  { id: 'f10', x: 1382, baseY: 355, height: 228, width: 106, tiers: 5, foliageColor: '#3E5256', foliageShadow: '#35474B' },
];
const SKY_ACCENTS = [
  { x: 95, y: 88, size: 7, kind: 'star' as const, opacity: 0.55 }, { x: 240, y: 145, size: 3, kind: 'dot' as const, opacity: 0.45 },
  { x: 375, y: 74, size: 5.5, kind: 'star' as const, opacity: 0.5 }, { x: 540, y: 122, size: 2.5, kind: 'dot' as const, opacity: 0.45 },
  { x: 710, y: 66, size: 6.5, kind: 'star' as const, opacity: 0.55 }, { x: 890, y: 138, size: 3, kind: 'dot' as const, opacity: 0.45 },
  { x: 1060, y: 82, size: 5.5, kind: 'star' as const, opacity: 0.5 }, { x: 1215, y: 148, size: 2.8, kind: 'dot' as const, opacity: 0.45 },
  { x: 1350, y: 92, size: 7, kind: 'star' as const, opacity: 0.55 },
];

/** Illustrated fir with curved sage-teal boughs and cream snow caps. */
const IllustratedPineTree: React.FC<{ tree: TreeSpec }> = ({ tree }) => {
  const { x, baseY, height, width, tiers, foliageColor, foliageShadow, opacity = 1 } = tree;
  const trunkH = Math.max(14, height * 0.11), crownH = height - trunkH, topY = baseY - height;
  const tierElements = Array.from({ length: tiers }, (_, idx) => {
    const pB = (idx + 1) / tiers, pT = idx / tiers;
    const tTop = topY + crownH * pT * 0.78, tBot = topY + crownH * (0.28 + pB * 0.72);
    const halfW = width * 0.5 * (0.36 + pB * 0.64), dip = 6 + idx * 1.8;
    const bough = [`M ${x} ${tTop}`, `Q ${x + halfW * 0.58} ${tTop + (tBot - tTop) * 0.55}, ${x + halfW} ${tBot}`, `Q ${x + halfW * 0.45} ${tBot + dip}, ${x} ${tBot + dip * 0.45}`,
      `Q ${x - halfW * 0.45} ${tBot + dip}, ${x - halfW} ${tBot}`, `Q ${x - halfW * 0.58} ${tTop + (tBot - tTop) * 0.55}, ${x} ${tTop}`, 'Z'].join(' ');
    const sMid = tTop + (tBot - tTop) * (idx === 0 ? 0.68 : 0.62), sW = halfW * (idx === 0 ? 0.76 : 0.72);
    const cap = [`M ${x} ${tTop - 0.5}`, `Q ${x + sW * 0.62} ${tTop + (sMid - tTop) * 0.48}, ${x + sW} ${sMid}`, `Q ${x + sW * 0.58} ${sMid + 5}, ${x + sW * 0.25} ${sMid - 1}`,
      `Q ${x} ${sMid + 6}, ${x - sW * 0.28} ${sMid - 1}`, `Q ${x - sW * 0.62} ${sMid + 4}, ${x - sW} ${sMid}`, `Q ${x - sW * 0.62} ${tTop + (sMid - tTop) * 0.48}, ${x} ${tTop - 0.5}`, 'Z'].join(' ');
    return (
      <g key={`${tree.id}-t-${idx}`}>
        <path d={bough} fill={idx % 2 === 0 ? foliageColor : foliageShadow} />
        <path d={cap} fill="#FAF8F3" fillOpacity={0.94} />
        <path d={`M ${x - sW * 0.55} ${sMid + 1.5} Q ${x} ${sMid + 5.5}, ${x + sW * 0.55} ${sMid + 1.5}`} fill="none" stroke="#DCE3E2" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
      </g>
    );
  });
  return (
    <g opacity={opacity}>
      <rect x={x - Math.max(3, width * 0.045)} y={baseY - trunkH - 4} width={Math.max(6, width * 0.09)} height={trunkH + 6} rx={2.5} fill="#4A4A44" fillOpacity={0.78} />
      {tierElements.reverse()}
    </g>
  );
};

/* ---------- Kashmir scenery pieces ---------- */
const FAR: [number, number][] = [[0, 235], [110, 165], [215, 205], [390, 92], [520, 200], [650, 140], [800, 222], [960, 82], [1100, 198], [1235, 128], [1350, 200], [1440, 160]];
const NEAR: [number, number][] = [[0, 270], [160, 205], [300, 250], [470, 175], [610, 255], [760, 195], [900, 262], [1060, 188], [1210, 256], [1330, 205], [1440, 250]];
const ridge = (pts: [number, number][]) => `M0 340 ${pts.map(([x, y]) => `L${x} ${y}`).join(' ')} L1440 340Z`;
const facets = (pts: [number, number][], id: string) =>
  pts.map(([x, y], i) => {
    const n = pts[i + 1]; if (!n || n[1] < y) return null;
    return <path key={`${id}${i}`} d={`M${x} ${y} L${n[0]} ${n[1]} L${x + (n[0] - x) * 0.35} ${y + (n[1] - y) * 0.7}Z`} fill="#5E7882" opacity={0.2} />;
  });

function fern(x: number, y: number, a: number, l: number, d: number): string {
  if (d === 0 || l < 3) return '';
  const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
  let s = `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  for (const t of [0.4, 0.7]) { const bx = x + (x2 - x) * t, by = y + (y2 - y) * t; s += fern(bx, by, a + 0.85, l * 0.4, d - 1) + fern(bx, by, a - 0.85, l * 0.4, d - 1); }
  return s;
}
const FROST_PATH = [0.15, 0.5, 0.85, 1.2].map((a) => fern(0, 0, a, 175 - a * 25, 4)).join('');

const CSS = `
@keyframes wsTwinkle{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
@keyframes wsDrift{from{transform:translateX(-10%)}to{transform:translateX(10%)}}
@keyframes wsKen{from{transform:scale(1)}to{transform:scale(1.07)}}
@keyframes wsBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes wsFlick{0%,100%{opacity:1}50%{opacity:.8}}
@keyframes wsShimmer{0%,100%{opacity:.25}50%{opacity:.7}}
.ws-tw{animation:wsTwinkle 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.ws-drift{animation:wsDrift 45s ease-in-out infinite alternate}
.ws-ken{animation:wsKen 40s ease-in-out infinite alternate}
.ws-bob{animation:wsBob 6s ease-in-out infinite}
.ws-flick{animation:wsFlick 3.2s ease-in-out infinite}
.ws-shim{animation:wsShimmer 5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ws-tw,.ws-drift,.ws-ken,.ws-bob,.ws-flick,.ws-shim{animation:none}}
:where(.frost-card){position:relative}
.frost-card{border-radius:1.5rem;padding:1rem;
 background:radial-gradient(circle at 0 0,rgba(255,255,255,.7),transparent 38%),radial-gradient(circle at 100% 100%,rgba(255,255,255,.55),transparent 34%),linear-gradient(150deg,rgba(255,255,255,.66),rgba(255,255,255,.34));
 -webkit-backdrop-filter:blur(22px) saturate(1.35);backdrop-filter:blur(22px) saturate(1.35);border:1px solid rgba(255,255,255,.78);
 box-shadow:inset 0 1px 0 #fff,inset 0 0 26px 4px rgba(225,240,244,.5),0 18px 48px rgba(30,50,62,.16);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.frost-card:hover{transform:translateY(-2px)}
.frost-card::before{content:'';position:absolute;left:22px;right:22px;top:-3px;height:13px;pointer-events:none;z-index:2;
 background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='13' viewBox='0 0 140 13'><path d='M0 0H140V5Q122 13 105 6Q88 0 70 7Q52 14 35 6Q18 0 0 7Z' fill='white'/></svg>") repeat-x top/140px 13px;
 filter:drop-shadow(0 2px 2px rgba(46,68,71,.12))}
`;

function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!, dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, t = 0, px = -999, py = -999, wind = 0, tw = 0;
    const resize = () => { w = window.innerWidth; h = window.innerHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const pm = (e: PointerEvent) => { px = e.clientX; py = e.clientY; tw = (e.clientX / w - 0.5) * 1.6; };
    resize(); window.addEventListener('resize', resize); window.addEventListener('pointermove', pm);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fl = Array.from({ length: 80 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 2.5 + Math.random() * 6.5, vy: 0.25 + Math.random() * 0.45, vx: 0.15 + Math.random() * 0.3, ph: Math.random() * 6.28, soft: Math.random() < 0.45 }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of fl) {
        if (f.soft) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.8, 0, 6.283); ctx.fill(); }
        else { ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.shadowColor = 'rgba(72,99,102,.25)'; ctx.shadowBlur = 4; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.8, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; }
      }
    };
    const tick = () => {
      t += 0.01; wind += (tw - wind) * 0.03;
      for (const f of fl) {
        f.y += f.vy * (0.6 + f.r / 9); f.x += f.vx + wind * (0.5 + f.r / 6) + Math.sin(t + f.ph) * 0.3;
        const dx = f.x - px, dy = f.y - py, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0) { f.x += (dx / d) * (120 - d) * 0.05; f.y += (dy / d) * (120 - d) * 0.025; }
        if (f.y > h + 20) { f.y = -20; f.x = Math.random() * w; } if (f.x > w + 20) f.x = -20; if (f.x < -20) f.x = w + 20;
      }
      draw(); raf = requestAnimationFrame(tick);
    };
    if (reduce) draw(); else raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', pm); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0" aria-hidden="true" />;
}

const Layer: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div className="absolute inset-x-0 bottom-0 h-[54vh] min-h-[300px]" style={{ transform: `translate3d(calc(var(--mx,0) * ${-k}px), calc(var(--my,0) * ${-k / 2}px), 0) scale(1.06)`, transformOrigin: '50% 100%', transition: 'transform .6s cubic-bezier(.2,.8,.2,1)' }}>
    <svg viewBox="0 0 1440 380" preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden="true">{children}</svg>
  </div>
);

/**
 * Kashmir winter backdrop. Drop a photo at /public/kashmir.jpg and it fades in
 * over the painted scene automatically (with slow zoom, frost and snow on top).
 */
export const WinterScenery: React.FC<{ snow?: boolean }> = ({ snow = true }) => {
  const [photo, setPhoto] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const frost = useMemo(() => FROST_PATH, []);
  useEffect(() => {
    const f = (e: PointerEvent) => { root.current?.style.setProperty('--mx', String((e.clientX / window.innerWidth - 0.5) * 2)); root.current?.style.setProperty('--my', String((e.clientY / window.innerHeight - 0.5) * 2)); };
    window.addEventListener('pointermove', f);
    return () => window.removeEventListener('pointermove', f);
  }, []);
  const hx = 1190, hy = 332;
  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden" style={{ background: 'linear-gradient(180deg,#BFD4E0 0%,#E6E6E4 52%,#F5EBDA 100%)' }}>
      <style>{CSS}</style>
      <img src="/kashmir.jpg" alt="" onLoad={() => setPhoto(true)} onError={() => setPhoto(false)} className="ws-ken absolute inset-0 h-full w-full object-cover" style={{ opacity: photo ? 1 : 0, transition: 'opacity 1.2s' }} />

      <div className="absolute inset-0" style={{ opacity: photo ? 0 : 1, transition: 'opacity 1s' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 45% 35% at 72% 14%, rgba(255,240,205,.85), transparent 70%)' }} />
        <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMin slice" className="absolute left-0 top-0 h-[38vh] w-full">
          {SKY_ACCENTS.map((a, i) => a.kind === 'star'
            ? <path key={i} className="ws-tw" style={{ animationDelay: `${i * 0.5}s` }} d={`M ${a.x} ${a.y - a.size} Q ${a.x} ${a.y}, ${a.x + a.size} ${a.y} Q ${a.x} ${a.y}, ${a.x} ${a.y + a.size} Q ${a.x} ${a.y}, ${a.x - a.size} ${a.y} Q ${a.x} ${a.y}, ${a.x} ${a.y - a.size} Z`} fill="#C87D28" fillOpacity={a.opacity} />
            : <circle key={i} className="ws-tw" style={{ animationDelay: `${i * 0.5}s` }} cx={a.x} cy={a.y} r={a.size} fill="#7A9696" fillOpacity={a.opacity} />)}
        </svg>

        <Layer k={8}>
          <defs>
            <linearGradient id="wsFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".38" stopColor="#DCE7EA" /><stop offset="1" stopColor="#A9BDC4" /></linearGradient>
            <linearGradient id="wsNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4F8F8" /><stop offset=".4" stopColor="#B9CACD" /><stop offset="1" stopColor="#8FA5AC" /></linearGradient>
            <linearGradient id="wsLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3ECEE" /><stop offset="1" stopColor="#BCCFD3" /></linearGradient>
            <radialGradient id="wsGlow"><stop offset="0" stopColor="#F2B652" stopOpacity=".7" /><stop offset="1" stopColor="#F2B652" stopOpacity="0" /></radialGradient>
          </defs>
          <path d={ridge(FAR)} fill="url(#wsFar)" />{facets(FAR, 'a')}
          <path d={ridge(NEAR)} fill="url(#wsNear)" />{facets(NEAR, 'b')}
          <rect x="0" y="296" width="1440" height="60" fill="url(#wsLake)" />
          {[308, 318, 328, 338].map((y, i) => <path key={y} className="ws-shim" style={{ animationDelay: `${i * 1.1}s` }} d={`M${120 + i * 90} ${y} Q${300 + i * 60} ${y - 3} ${480 + i * 70} ${y} T${900 + i * 80} ${y}`} stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" />)}
        </Layer>

        <div className="ws-drift absolute inset-x-0 bottom-[24vh] h-24" style={{ background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent)', filter: 'blur(18px)' }} />

        <Layer k={18}>
          {DISTANT_TREES.map((t) => <IllustratedPineTree key={t.id} tree={t} />)}
          <g transform="translate(440 336)">
            <path d="M0 0L0 -52M0 -52L-30 -88M0 -52L26 -92M-16 -72L-46 -82M13 -74L42 -80M-30 -88L-40 -114M26 -92L38 -118" stroke="#4A4A44" strokeOpacity=".8" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M0 -52L-30 -88M0 -52L26 -92M-16 -72L-46 -82M13 -74L42 -80" stroke="#FAF8F3" strokeWidth="1.4" strokeLinecap="round" fill="none" transform="translate(0 -2)" />
            {[[-40, -114], [38, -118], [-46, -82], [42, -80], [-30, -88], [26, -92], [-8, -96], [14, -104], [-22, -60], [30, -58]].map(([lx, ly], i) => <circle key={i} cx={lx} cy={ly} r={3 + (i % 3)} fill={i % 2 ? '#C87D28' : '#B8651F'} opacity=".85" />)}
          </g>
          <g transform={`translate(${hx} ${hy})`}>
            <circle cx="0" cy="-24" r="80" fill="url(#wsGlow)" />
            <rect x="14" y="-72" width="10" height="22" fill="#5A4636" />
            <rect x="-34" y="-38" width="68" height="38" rx="2" fill="#7A5A44" />
            <path d="M-46 -36 L0 -74 L46 -36Z" fill="#3F5A5E" />
            <path d="M-46 -36 L0 -74 L46 -36 L37 -41 Q0 -62 -37 -41Z" fill="#FAF8F3" />
            <rect className="ws-flick" x="-25" y="-28" width="15" height="15" rx="2" fill="#F7C768" /><rect className="ws-flick" x="10" y="-28" width="15" height="15" rx="2" fill="#F7C768" style={{ animationDelay: '.7s' }} />
          </g>
          <g transform="translate(850 332)">
            <g className="ws-bob">
              <ellipse cx="2" cy="8" rx="62" ry="5" fill="#B85D69" opacity=".18" />
              <path d="M-55 0 Q0 14 60 -4 L52 -8 Q0 6 -48 -6Z" fill="#B85D69" />
              <path d="M-22 -6 L-20 -26 Q4 -34 28 -26 L30 -6Z" fill="#EFE3C4" stroke="#C87D28" strokeWidth="1" />
              <path d="M-18 -8 v4 M-8 -8 v4 M2 -8 v4 M12 -8 v4 M22 -8 v4" stroke="#C87D28" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="42" cy="-12" r="12" fill="url(#wsGlow)" /><circle cx="42" cy="-12" r="2.6" fill="#F7C768" />
              <path d="M58 -4 L76 -32" stroke="#7A5A44" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        </Layer>

        <Layer k={30}>
          <path d="M0 330 Q360 296 720 322 T1440 312 L1440 380 L0 380Z" fill="#F4F5EF" />
          {FOREGROUND_TREES.map((t) => <IllustratedPineTree key={t.id} tree={t} />)}
          <path d="M0 362 Q260 344 580 358 T1120 352 T1440 360 L1440 380 L0 380Z" fill="#FAF8F3" fillOpacity=".97" />
          {Array.from({ length: 16 }, (_, i) => <circle key={i} className="ws-tw" style={{ animationDelay: `${(i % 7) * 0.6}s` }} cx={(i * 97 + 40) % 1400} cy={364 + ((i * 13) % 14)} r={1.6} fill="#fff" />)}
        </Layer>
      </div>

      {/* photo readability tint */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(236,240,242,.28),rgba(223,225,214,.5))', opacity: photo ? 1 : 0, transition: 'opacity 1s' }} />
      {/* frost: edge haze, ice ferns in the top corners, rising ground mist */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(236,246,249,.6) 100%)' }} />
      <div className="absolute inset-x-0 bottom-0 h-[30vh]" style={{ background: 'linear-gradient(0deg, rgba(255,255,255,.55), transparent)' }} />
      {[{ s: 'scaleX(1)', p: 'left-0' }, { s: 'scaleX(-1)', p: 'right-0' }].map((c) => (
        <svg key={c.p} viewBox="0 0 200 200" className={`absolute top-0 ${c.p} w-[30vw] max-w-[340px]`} style={{ transform: c.s, overflow: 'visible', filter: 'drop-shadow(0 0 4px rgba(255,255,255,.9))' }}>
          <path d={frost} stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      ))}
      {snow && <SnowCanvas />}
    </div>
  );
};
export default WinterScenery;
