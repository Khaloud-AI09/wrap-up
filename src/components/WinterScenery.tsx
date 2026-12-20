import React from 'react';

interface TreeSpec {
  id: string;
  x: number;
  baseY: number;
  height: number;
  width: number;
  tiers: number;
  foliageColor: string;
  foliageShadow: string;
  opacity?: number;
}

const DISTANT_TREES: TreeSpec[] = [
  { id: 'd1', x: 75, baseY: 325, height: 155, width: 72, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.48 },
  { id: 'd2', x: 215, baseY: 330, height: 135, width: 64, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.42 },
  { id: 'd3', x: 425, baseY: 334, height: 145, width: 68, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.44 },
  { id: 'd4', x: 650, baseY: 336, height: 125, width: 58, tiers: 3, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.36 },
  { id: 'd5', x: 865, baseY: 334, height: 142, width: 66, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.4 },
  { id: 'd6', x: 1095, baseY: 330, height: 150, width: 70, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.46 },
  { id: 'd7', x: 1320, baseY: 326, height: 160, width: 74, tiers: 4, foliageColor: '#697D80', foliageShadow: '#5C7073', opacity: 0.48 },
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
  { x: 95, y: 88, size: 7, kind: 'star' as const, opacity: 0.42 },
  { x: 240, y: 145, size: 3, kind: 'dot' as const, opacity: 0.36 },
  { x: 375, y: 74, size: 5.5, kind: 'star' as const, opacity: 0.32 },
  { x: 540, y: 122, size: 2.5, kind: 'dot' as const, opacity: 0.34 },
  { x: 710, y: 66, size: 6.5, kind: 'star' as const, opacity: 0.38 },
  { x: 890, y: 138, size: 3, kind: 'dot' as const, opacity: 0.35 },
  { x: 1060, y: 82, size: 5.5, kind: 'star' as const, opacity: 0.34 },
  { x: 1215, y: 148, size: 2.8, kind: 'dot' as const, opacity: 0.36 },
  { x: 1350, y: 92, size: 7, kind: 'star' as const, opacity: 0.44 },
];

/**
 * Renders an illustrated fir/pine tree with softly curved sage-teal boughs
 * and natural cream snow caps resting along the upper branches.
 */
const IllustratedPineTree: React.FC<{ tree: TreeSpec }> = ({ tree }) => {
  const { x, baseY, height, width, tiers, foliageColor, foliageShadow, opacity = 1 } = tree;
  const trunkH = Math.max(14, height * 0.11);
  const crownH = height - trunkH;
  const topY = baseY - height;

  const tierElements = Array.from({ length: tiers }, (_, idx) => {
    const progressBottom = (idx + 1) / tiers;
    const progressTop = idx / tiers;

    const tierTopY = topY + crownH * progressTop * 0.78;
    const tierBottomY = topY + crownH * (0.28 + progressBottom * 0.72);
    const halfW = (width * 0.5) * (0.36 + progressBottom * 0.64);
    const curveDip = 6 + idx * 1.8;

    // Softly curved evergreen bough silhouette
    const boughPath = [
      `M ${x} ${tierTopY}`,
      `Q ${x + halfW * 0.58} ${tierTopY + (tierBottomY - tierTopY) * 0.55}, ${x + halfW} ${tierBottomY}`,
      `Q ${x + halfW * 0.45} ${tierBottomY + curveDip}, ${x} ${tierBottomY + curveDip * 0.45}`,
      `Q ${x - halfW * 0.45} ${tierBottomY + curveDip}, ${x - halfW} ${tierBottomY}`,
      `Q ${x - halfW * 0.58} ${tierTopY + (tierBottomY - tierTopY) * 0.55}, ${x} ${tierTopY}`,
      'Z',
    ].join(' ');

    // Soft off-white/cream snow cap resting along the upper edge and scalloped tips
    const snowScale = idx === 0 ? 0.68 : 0.62;
    const snowMidY = tierTopY + (tierBottomY - tierTopY) * snowScale;
    const snowHalfW = halfW * (idx === 0 ? 0.76 : 0.72);
    const snowCapPath = [
      `M ${x} ${tierTopY - 0.5}`,
      `Q ${x + snowHalfW * 0.62} ${tierTopY + (snowMidY - tierTopY) * 0.48}, ${x + snowHalfW} ${snowMidY}`,
      `Q ${x + snowHalfW * 0.58} ${snowMidY + 5}, ${x + snowHalfW * 0.25} ${snowMidY - 1}`,
      `Q ${x} ${snowMidY + 6}, ${x - snowHalfW * 0.28} ${snowMidY - 1}`,
      `Q ${x - snowHalfW * 0.62} ${snowMidY + 4}, ${x - snowHalfW} ${snowMidY}`,
      `Q ${x - snowHalfW * 0.62} ${tierTopY + (snowMidY - tierTopY) * 0.48}, ${x} ${tierTopY - 0.5}`,
      'Z',
    ].join(' ');

    return (
      <g key={`${tree.id}-t-${idx}`}>
        <path d={boughPath} fill={idx % 2 === 0 ? foliageColor : foliageShadow} />
        <path d={snowCapPath} fill="#FAF8F3" fillOpacity={0.94} />
        {/* Delicate sage-frost underside accent */}
        <path
          d={`M ${x - snowHalfW * 0.55} ${snowMidY + 1.5} Q ${x} ${snowMidY + 5.5}, ${x + snowHalfW * 0.55} ${snowMidY + 1.5}`}
          fill="none"
          stroke="#DCE3E2"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </g>
    );
  });

  return (
    <g opacity={opacity}>
      {/* Subtle trunk */}
      <rect
        x={x - Math.max(3, width * 0.045)}
        y={baseY - trunkH - 4}
        width={Math.max(6, width * 0.09)}
        height={trunkH + 6}
        rx={2.5}
        fill="#4A4A44"
        fillOpacity={0.78}
      />
      {/* Draw bottom tiers first so upper tiers overlap naturally */}
      {tierElements.reverse()}
    </g>
  );
};

/**
 * Soft, cozy hand-illustrated winter backdrop:
 * - Warm ivory-parchment / pale frost-cream gradient (#F3EFE6 -> #FAF8F3)
 * - Subtle paper/snow-grain texture
 * - Tiny scattered star & flake sky accents
 * - Snow-dusted pine/fir trees in muted slate-teal / dusty sage-charcoal (#3E5256 - #4B6063)
 */
export const WinterScenery: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #F3EFE6 0%, #F7F4EC 52%, #FAF8F3 100%)',
      }}
    >
      {/* Warm sunlit parchment radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 8%, rgba(255, 253, 249, 0.72) 0%, rgba(243, 239, 230, 0) 75%)',
        }}
      />

      {/* Delicate subtle paper / snow-grain texture */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.045]" aria-hidden="true">
        <filter id="wrapup-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#wrapup-paper-grain)" />
      </svg>

      {/* Upper & mid-sky scattered illustrated star & flake accents */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMin slice"
        className="absolute top-0 left-0 h-[38vh] w-full"
      >
        {SKY_ACCENTS.map((acc, i) =>
          acc.kind === 'star' ? (
            <path
              key={`star-${i}`}
              d={`M ${acc.x} ${acc.y - acc.size} Q ${acc.x} ${acc.y}, ${acc.x + acc.size} ${acc.y} Q ${acc.x} ${acc.y}, ${acc.x} ${acc.y + acc.size} Q ${acc.x} ${acc.y}, ${acc.x - acc.size} ${acc.y} Q ${acc.x} ${acc.y}, ${acc.x} ${acc.y - acc.size} Z`}
              fill="#4B6063"
              fillOpacity={acc.opacity}
            />
          ) : (
            <circle
              key={`dot-${i}`}
              cx={acc.x}
              cy={acc.y}
              r={acc.size}
              fill="#4B6063"
              fillOpacity={acc.opacity}
            />
          )
        )}
      </svg>

      {/* Illustrated snow-dusted sage-charcoal pine row anchored along the lower edge */}
      <svg
        viewBox="0 0 1440 380"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-0 h-[35vh] min-h-[210px] max-h-[340px] w-full"
      >
        {/* Distant misty snow ridge */}
        <path
          d="M0,318 Q220,278 460,308 T940,295 T1440,310 L1440,380 L0,380 Z"
          fill="#E2E6E2"
          fillOpacity="0.65"
        />

        {/* Distant muted sage pines */}
        {DISTANT_TREES.map((tree) => (
          <IllustratedPineTree key={tree.id} tree={tree} />
        ))}

        {/* Mid-ground gentle snowdrift bank */}
        <path
          d="M0,342 Q320,312 680,338 T1440,330 L1440,380 L0,380 Z"
          fill="#ECE8DD"
          fillOpacity="0.92"
        />

        {/* Foreground illustrated snow-dusted pine trees */}
        {FOREGROUND_TREES.map((tree) => (
          <IllustratedPineTree key={tree.id} tree={tree} />
        ))}

        {/* Soft foreground cream snowbank */}
        <path
          d="M0,362 Q260,344 580,358 T1120,352 T1440,360 L1440,380 L0,380 Z"
          fill="#FAF8F3"
          fillOpacity="0.96"
        />
      </svg>
    </div>
  );
};
