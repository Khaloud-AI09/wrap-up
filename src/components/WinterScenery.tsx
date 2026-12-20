import React from 'react';

export const WinterScenery: React.FC = () => {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      style={{
        background:
          'linear-gradient(180deg, #ECECE4 0%, #E7E7DE 52%, #DFE1D6 100%)',
      }}
      aria-hidden="true"
    >
      {/* Subtle warm paper/linen grain texture */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `radial-gradient(rgba(70, 90, 88, 0.14) 0.75px, transparent 0.75px)`,
          backgroundSize: '18px 18px',
        }}
      />

      {/* Soft distant mist glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45vh]"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(255, 255, 255, 0.55) 0%, transparent 75%)',
        }}
      />

      {/* Hand-illustrated Pine Trees & Snowy Hills Row */}
      <svg
        viewBox="0 0 1440 340"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-0 w-full h-[240px] sm:h-[290px] md:h-[340px]"
      >
        <defs>
          {/* Reusable Light Sage Pine (like the background trees in your slide) */}
          <g id="pine-light">
            <path
              d="M0,-175 L-22,-130 L-10,-130 L-36,-82 L-18,-82 L-50,-32 L-24,-32 L-62,15 L62,15 L24,-32 L50,-32 L18,-82 L36,-82 L10,-130 L22,-130 Z"
              fill="#A6B7A5"
            />
            {/* Hand-drawn squiggly needle marks */}
            <path
              d="M-8,-120 L2,-115 L-5,-110 M6,-92 L16,-88 L9,-82 M-18,-62 L-6,-56 L-14,-49 M8,-40 L22,-34 L12,-28 M-28,-12 L-10,-6 L-20,2 M14,-10 L30,-4 L20,4"
              fill="none"
              stroke="#486366"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <rect x="-4" y="14" width="8" height="22" fill="#829688" />
          </g>

          {/* Reusable Dark Slate-Teal Pine (foreground accent trees) */}
          <g id="pine-dark">
            <path
              d="M0,-195 L-25,-145 L-11,-145 L-42,-92 L-20,-92 L-56,-36 L-26,-36 L-68,18 L68,18 L26,-36 L56,-36 L20,-92 L42,-92 L11,-145 L25,-145 Z"
              fill="#3F5A5E"
            />
            {/* Soft lighter highlight strokes */}
            <path
              d="M-6,-132 L4,-126 L-3,-120 M10,-72 L22,-66 L14,-58 M-20,-18 L-6,-12 L-16,-4"
              fill="none"
              stroke="#7A9696"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.65"
            />
            <rect x="-5" y="17" width="10" height="24" fill="#2E4447" />
          </g>
        </defs>

        {/* Distant rolling snow slope */}
        <path
          d="M0,255 Q240,215 480,248 T960,232 T1440,250 L1440,340 L0,340 Z"
          fill="#DDE2DA"
        />

        {/* Back layer — light sage pines */}
        <use href="#pine-light" transform="translate(80, 275) scale(0.95)" />
        <use href="#pine-light" transform="translate(275, 265) scale(1.05)" />
        <use href="#pine-light" transform="translate(520, 255) scale(1.12)" />
        <use href="#pine-light" transform="translate(760, 268) scale(0.98)" />
        <use href="#pine-light" transform="translate(990, 258) scale(1.1)" />
        <use href="#pine-light" transform="translate(1220, 265) scale(1.02)" />
        <use href="#pine-light" transform="translate(1390, 275) scale(0.92)" />

        {/* Front layer — deep slate-teal pines */}
        <use href="#pine-dark" transform="translate(175, 290) scale(0.88)" />
        <use href="#pine-dark" transform="translate(415, 282) scale(0.96)" />
        <use href="#pine-dark" transform="translate(650, 288) scale(0.9)" />
        <use href="#pine-dark" transform="translate(885, 282) scale(1.0)" />
        <use href="#pine-dark" transform="translate(1115, 286) scale(0.92)" />
        <use href="#pine-dark" transform="translate(1315, 292) scale(0.85)" />

        {/* Foreground soft creamy snow drift */}
        <path
          d="M0,295 Q360,262 720,288 T1440,280 L1440,340 L0,340 Z"
          fill="#F4F5EF"
        />
      </svg>
    </div>
  );
};
