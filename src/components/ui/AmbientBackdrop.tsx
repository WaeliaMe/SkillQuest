import React from 'react';

const PARTICLES = [
  { cx: 92, cy: 78, r: 1.4, opacity: 0.55 },
  { cx: 215, cy: 140, r: 1.1, opacity: 0.4 },
  { cx: 360, cy: 62, r: 1.8, opacity: 0.7 },
  { cx: 510, cy: 190, r: 1.2, opacity: 0.45 },
  { cx: 680, cy: 95, r: 1.5, opacity: 0.6 },
  { cx: 830, cy: 155, r: 2.0, opacity: 0.75 },
  { cx: 970, cy: 70, r: 1.3, opacity: 0.5 },
  { cx: 1140, cy: 120, r: 1.7, opacity: 0.65 },
  { cx: 1290, cy: 85, r: 1.2, opacity: 0.45 },
  { cx: 1380, cy: 210, r: 1.6, opacity: 0.55 },
  { cx: 165, cy: 360, r: 1.3, opacity: 0.4 },
  { cx: 440, cy: 420, r: 1.5, opacity: 0.5 },
  { cx: 760, cy: 390, r: 1.2, opacity: 0.35 },
  { cx: 1050, cy: 340, r: 1.8, opacity: 0.6 },
  { cx: 1250, cy: 450, r: 1.4, opacity: 0.45 },
  { cx: 280, cy: 640, r: 1.2, opacity: 0.35 },
  { cx: 620, cy: 690, r: 1.6, opacity: 0.5 },
  { cx: 940, cy: 610, r: 1.3, opacity: 0.4 },
  { cx: 1320, cy: 700, r: 1.5, opacity: 0.5 },
];

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Balanced Midnight-Navy, Cyan, Violet & Subtle Magenta Glows */}
      <div className="absolute -top-24 right-[-10%] w-[300px] sm:w-[480px] lg:w-[640px] h-[300px] sm:h-[480px] lg:h-[640px] rounded-full bg-[#38BDF8]/10 blur-[120px] lg:blur-[140px]" />
      <div className="absolute top-[18%] -left-32 w-[260px] sm:w-[400px] lg:w-[520px] h-[260px] sm:h-[400px] lg:h-[520px] rounded-full bg-[#8B5CF6]/14 blur-[120px] lg:blur-[140px]" />
      <div className="absolute bottom-[-12%] right-[14%] w-[280px] sm:w-[420px] lg:w-[560px] h-[220px] sm:h-[320px] lg:h-[420px] rounded-full bg-[#E879F9]/8 blur-[130px] lg:blur-[150px]" />

      {/* Abstract Flowing Ribbon Shapes & Subtle Glowing Particles */}
      <div className="sq-ambient-svg-layer">
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-full"
        >
        <defs>
          <linearGradient id="sq-wave-1" x1="0" y1="0" x2="1440" y2="500" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="48%" stopColor="#8B5CF6" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="sq-wave-2" x1="1440" y1="120" x2="200" y2="800" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.14" />
            <stop offset="60%" stopColor="#6D28D9" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#111827" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Flowing abstract purple curves */}
        <path
          d="M-60 220C220 110 490 310 780 190C1070 70 1260 220 1510 130V360C1240 430 1010 260 720 380C430 500 180 320 -60 410V220Z"
          fill="url(#sq-wave-1)"
        />
        <path
          d="M-40 610C260 510 520 680 840 570C1140 465 1290 610 1500 540"
          stroke="url(#sq-wave-2)"
          strokeWidth="2"
        />
        <path
          d="M-40 645C290 545 550 720 870 605C1160 500 1310 645 1500 580"
          stroke="#8B5CF6"
          strokeOpacity="0.12"
          strokeWidth="1.2"
        />

        {/* Subtle glowing particles */}
        {PARTICLES.map((p, i) => (
          <g key={i}>
            <circle cx={p.cx} cy={p.cy} r={p.r * 2.8} fill="#A78BFA" fillOpacity={p.opacity * 0.2} />
            <circle cx={p.cx} cy={p.cy} r={p.r} fill="#E9D5FF" fillOpacity={p.opacity} />
          </g>
        ))}
        </svg>
      </div>
    </div>
  );
}
