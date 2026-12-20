import { useEffect, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
export type Scene = 'day' | 'dusk' | 'night';
export const autoScene = (): Scene => { const h = new Date().getHours(); return h >= 7 && h < 16 ? 'day' : h >= 16 && h < 18 ? 'dusk' : 'night'; };

const PAL = {
  day: { sky: 'linear-gradient(180deg,#B9CFDC 0%,#E4E3E3 55%,#F6EBD9 100%)', far: '#C9D5D6', mid: '#B1C2C1', dim: 1, glow: 0.4, orb: '#FFF4D6', l: '70%', t: '13%', stars: 0 },
  dusk: { sky: 'linear-gradient(180deg,#7F8DB8 0%,#D3A3B3 52%,#F5C79B 100%)', far: '#A59FC2', mid: '#8E8BAE', dim: 0.88, glow: 0.85, orb: '#FFD3A0', l: '24%', t: '42%', stars: 0.3 },
  night: { sky: 'linear-gradient(180deg,#16233F 0%,#2C3C66 55%,#566892 100%)', far: '#46567A', mid: '#364565', dim: 0.58, glow: 1, orb: '#FBF7E8', l: '74%', t: '11%', stars: 1 },
};
const STARS: [string, string, number, string, string][] = [
  ['8%', '9%', 14, '#F3D9A4', '0s'], ['22%', '5%', 10, '#fff', '1.2s'], ['37%', '12%', 12, '#F3D9A4', '2s'], ['52%', '6%', 9, '#fff', '.6s'],
  ['64%', '10%', 13, '#F3D9A4', '1.8s'], ['86%', '4%', 10, '#fff', '2.6s'], ['93%', '16%', 12, '#F3D9A4', '.9s'], ['14%', '24%', 9, '#fff', '3s'], ['47%', '22%', 9, '#F3D9A4', '1.5s'],
];

function Pine({ x, y, w, h, body, stroke, hl, trunk }: { x: number; y: number; w: number; h: number; body: string; stroke: string; hl?: string; trunk: string }) {
  const tw = h * 0.1, fb = y - tw, top = fb - h * 0.9, th = h * 0.9;
  const els: ReactElement[] = [<rect key="t" x={x - tw * 0.4} y={fb - 4} width={tw * 0.8} height={tw + 4} rx={2} fill={trunk} />];
  for (let i = 0; i < 4; i++) {
    const ty = top + i * th * 0.22, by = ty + th * 0.4, hw = (w / 2) * (0.4 + 0.2 * i);
    els.push(<path key={'p' + i} fill={body} d={`M${x} ${ty} Q${x + hw * 0.5} ${(ty + by) / 2} ${x + hw} ${by} Q${x} ${by - 7} ${x - hw} ${by} Q${x - hw * 0.5} ${(ty + by) / 2} ${x} ${ty}Z`} />);
    els.push(<path key={'s' + i} fill="#F4F5EF" opacity={0.9} d={`M${x} ${ty} Q${x + hw * 0.25} ${ty + 10} ${x + hw * 0.5} ${ty + 16} Q${x + hw * 0.2} ${ty + 22} ${x} ${ty + 17} Q${x - hw * 0.2} ${ty + 22} ${x - hw * 0.5} ${ty + 16} Q${x - hw * 0.25} ${ty + 10} ${x} ${ty}Z`} />);
    let pts = '';
    for (let k = 0; k <= 8; k++) pts += `${x - hw * 0.6 + (hw * 1.2 * k) / 8},${by - 12 + (k % 2 ? 5 : 0)} `;
    els.push(<polyline key={'z' + i} points={pts} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />);
    if (hl) els.push(<path key={'h' + i} d={`M${x - hw * 0.15} ${ty + 24} Q${x - hw * 0.45} ${(ty + by) / 2} ${x - hw * 0.7} ${by - 8}`} fill="none" stroke={hl} strokeWidth={2} strokeLinecap="round" />);
  }
  return <g>{els}</g>;
}

const PEAKS: [number, number][] = [[120, 128], [340, 92], [560, 138], [820, 98], [1060, 134], [1300, 88]];
function Mountains({ peaks, fill }: { peaks: [number, number][]; fill: string }) {
  let d = 'M0 240';
  peaks.forEach(([px, py]) => { d += ` L${px - 100} 205 L${px} ${py}`; });
  d += ` L${peaks[peaks.length - 1][0] + 110} 205 L1440 240 V320 H0Z`;
  return (
    <g>
      <path d={d} style={{ fill, transition: 'fill 1.4s' }} />
      {peaks.map(([px, py], i) => <path key={i} d={`M${px} ${py} L${px - 24} ${py + 32} L${px - 9} ${py + 26} L${px} ${py + 38} L${px + 10} ${py + 27} L${px + 26} ${py + 33}Z`} fill="#F4F5EF" opacity={0.85} />)}
    </g>
  );
}

function Layer({ k, dim = 1, children }: { k: number; dim?: number; children: ReactNode }) {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[48vh] min-h-[260px]"
      style={{ transform: `translate3d(calc(var(--mx,0) * ${-k}px), calc(var(--my,0) * ${-k / 2}px), 0) scale(1.06)`, transformOrigin: '50% 100%', transition: 'transform .6s cubic-bezier(.2,.8,.2,1)' }}>
      <svg className="w-full h-full" style={{ filter: `brightness(${dim})`, transition: 'filter 1.4s' }} viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{children}</svg>
    </div>
  );
}

export default function Scenery({ scene }: { scene: Scene }) {
  const [photo, setPhoto] = useState(false);
  const P = PAL[scene];
  useEffect(() => {
    const root = document.documentElement;
    const f = (e: PointerEvent) => {
      root.style.setProperty('--mx', String((e.clientX / window.innerWidth - 0.5) * 2));
      root.style.setProperty('--my', String((e.clientY / window.innerHeight - 0.5) * 2));
      const el = (e.target as HTMLElement | null)?.closest?.('.glass') as HTMLElement | null;
      if (el) { const r = el.getBoundingClientRect(); el.style.setProperty('--gx', e.clientX - r.left + 'px'); el.style.setProperty('--gy', e.clientY - r.top + 'px'); }
    };
    window.addEventListener('pointermove', f);
    return () => window.removeEventListener('pointermove', f);
  }, []);
  const back: ReactElement[] = [], front: ReactElement[] = [];
  for (let i = 0; i < 18; i++) back.push(<Pine key={i} x={10 + i * 82} y={268 + ((i * 7) % 5) * 4} w={84} h={170 + ((i * 13) % 6) * 9} body="#A6B7A5" stroke="#486366" trunk="#7C8F8A" />);
  for (let i = 0; i < 11; i++) front.push(<Pine key={i} x={50 + i * 140 + ((i * 29) % 40)} y={298 + ((i * 5) % 3) * 4} w={118} h={215 + ((i * 11) % 5) * 12} body="#3F5A5E" stroke="#486366" hl="#7A9696" trunk="#2E4447" />);
  const hx = 1010, hy = 300;
  const hide = { opacity: photo ? 0 : 1, transition: 'opacity 1s' };
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" style={{ background: '#DFE1D6' }}>
      <img src="/scenery.jpg" alt="" onLoad={() => setPhoto(true)} onError={() => setPhoto(false)} className="absolute inset-0 h-full w-full object-cover" style={{ opacity: photo ? 1 : 0, transition: 'opacity 1s' }} />
      <div className="absolute inset-0" style={hide}>
        {(Object.keys(PAL) as Scene[]).map((k) => <div key={k} className="absolute inset-0" style={{ background: PAL[k].sky, opacity: scene === k ? 1 : 0, transition: 'opacity 1.4s' }} />)}
        <div className="absolute inset-0" style={{ opacity: P.stars, transition: 'opacity 1.4s' }}>
          {STARS.map(([l, t, sz, c, dl], i) => (
            <svg key={i} className="absolute twinkle" style={{ left: l, top: t, animationDelay: dl }} width={sz} height={sz} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10Z" fill={c} /></svg>
          ))}
        </div>
        <div className="absolute h-20 w-20 rounded-full" style={{ left: P.l, top: P.t, background: P.orb, boxShadow: `0 0 80px 30px ${P.orb}99`, transition: 'all 1.6s cubic-bezier(.4,0,.2,1)' }} />
        <Layer k={6} dim={P.dim}><Mountains peaks={PEAKS} fill={P.far} /></Layer>
        <Layer k={12} dim={P.dim}><Mountains peaks={PEAKS.map(([x, y]) => [x + 110, y + 42] as [number, number])} fill={P.mid} /><path d="M0 270 Q300 238 640 266 T1440 252 V320 H0Z" fill="#DDE2DA" /></Layer>
        <div className="absolute inset-x-0 bottom-[22vh] h-24 drift" style={{ background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent)', filter: 'blur(18px)' }} />
        <Layer k={20} dim={P.dim}>{back}</Layer>
        <Layer k={20}>
          <defs><radialGradient id="glow"><stop offset="0%" stopColor="#F2B652" stopOpacity=".7" /><stop offset="100%" stopColor="#F2B652" stopOpacity="0" /></radialGradient></defs>
          <g style={{ filter: `brightness(${0.55 + P.dim * 0.45})`, transition: 'filter 1.4s' }}>
            <circle cx={hx} cy={hy - 20} r={85} fill="url(#glow)" opacity={P.glow} style={{ transition: 'opacity 1.4s' }} />
            <rect x={hx + 14} y={hy - 66} width={10} height={20} fill="#5A4636" />
            <path className="smoke" d={`M${hx + 19} ${hy - 70} q-9 -9 0 -17 q9 -8 0 -17`} stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
            <rect x={hx - 32} y={hy - 36} width={64} height={36} rx={2} fill="#7A5A44" />
            <path d={`M${hx - 42} ${hy - 34} L${hx} ${hy - 68} L${hx + 42} ${hy - 34}Z`} fill="#3F5A5E" />
            <path d={`M${hx - 42} ${hy - 34} L${hx} ${hy - 68} L${hx + 42} ${hy - 34} L${hx + 34} ${hy - 38} Q${hx} ${hy - 56} ${hx - 34} ${hy - 38}Z`} fill="#F4F5EF" />
            <rect className="flicker" x={hx - 24} y={hy - 26} width={14} height={14} rx={2} fill="#F7C768" />
            <rect className="flicker" x={hx + 10} y={hy - 26} width={14} height={14} rx={2} fill="#F7C768" style={{ animationDelay: '.7s' }} />
          </g>
        </Layer>
        <Layer k={34} dim={P.dim}>
          {front}
          <path d="M0 304 Q360 276 720 298 T1440 290 V320 H0Z" fill="#F4F5EF" />
          <ellipse cx={210} cy={311} rx={160} ry={9} fill="#D2DDDB" />
          <path d="M120 303 Q205 322 292 301 L284 298 Q205 312 130 298Z" fill="#B85D69" />
          <path d="M168 300 L171 286 Q205 276 247 286 L250 300Z" fill="#E7D8B1" stroke="#C87D28" strokeWidth={1} />
          <path d="M292 301 L308 280" stroke="#7A5A44" strokeWidth={2} strokeLinecap="round" />
        </Layer>
        <div className="absolute inset-x-0 bottom-[8vh] h-20 drift" style={{ background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)', filter: 'blur(16px)', animationDirection: 'alternate-reverse' }} />
      </div>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(255,255,255,.12),rgba(20,35,45,.12))' }} />
    </div>
  );
}
