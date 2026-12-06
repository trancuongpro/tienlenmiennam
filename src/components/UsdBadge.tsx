import React from 'react';

interface UsdBadgeProps {
  amount: number;
  compact?: boolean;
}

export const UsdBadge: React.FC<UsdBadgeProps> = ({ amount, compact = false }) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-emerald-950/95 to-black/90 border border-emerald-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_6px_rgba(0,0,0,0.45)] ${
        compact ? 'px-1.5 py-0.5' : 'px-2.5 py-1'
      }`}
    >
      {/* 3D Stack of USD Money Bills (Cọc Tiền 3D) */}
      <svg
        viewBox="0 0 44 34"
        className={compact ? 'w-6 h-5 shrink-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]' : 'w-8 h-6 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="billTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="55%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="billSide" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>
          <linearGradient id="goldStrap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        {/* Bottom 3D stack thickness */}
        <polygon points="4,17 24,29 41,19 41,25 24,33 4,23" fill="url(#billSide)" stroke="#064e3b" strokeWidth="0.8" />
        {/* Middle bill layer lines */}
        <polyline points="4,20 24,31 41,22" fill="none" stroke="#86efac" strokeOpacity="0.45" strokeWidth="0.8" />
        <polyline points="4,18.5 24,29.5 41,20.5" fill="none" stroke="#86efac" strokeOpacity="0.55" strokeWidth="0.8" />

        {/* Top bill face (isometric 3D plane) */}
        <polygon
          points="4,14 21,4 41,15 24,26"
          fill="url(#billTop)"
          stroke="#dcfce7"
          strokeWidth="1"
        />
        {/* Inner decorative border on top bill */}
        <polygon
          points="7.5,14 21,6.5 37.5,15 24,23.5"
          fill="none"
          stroke="#064e3b"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        {/* Gold currency band wrapping around the 3D stack */}
        <polygon
          points="16,7 22,10.5 31,21.5 24.5,25.5"
          fill="url(#goldStrap)"
          opacity="0.92"
        />
        <polygon
          points="24.5,25.5 31,21.5 31,28.5 24.5,32.5"
          fill="#92400e"
        />
        {/* Dollar symbol */}
        <text
          x="22.5"
          y="17.5"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="900"
          fill="#052e16"
          transform="rotate(-26 22.5 15)"
          fontFamily="JetBrains Mono, monospace"
        >
          $
        </text>
      </svg>

      <span
        className={`font-mono-num font-bold tracking-tight text-amber-300 ${
          compact ? 'text-[11px] sm:text-xs' : 'text-sm'
        }`}
      >
        {amount.toLocaleString('en-US')} USD
      </span>
    </div>
  );
};
