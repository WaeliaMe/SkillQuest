import React from 'react';

interface XpProgressTrackProps {
  /** Percentage 0 to 100 */
  percent: number;
  variant?: 'xp' | 'compact';
  currentValueLabel?: string;
  targetValueLabel?: string;
  helperLabel?: string;
  showMilestones?: boolean;
  className?: string;
}

const MILESTONES = [
  { at: 25, label: '25%' },
  { at: 50, label: '50%' },
  { at: 75, label: '75%' },
  { at: 100, label: 'MAX' },
];

export function XpProgressTrack({
  percent,
  variant = 'compact',
  currentValueLabel,
  targetValueLabel,
  helperLabel,
  showMilestones = variant === 'xp',
  className = '',
}: XpProgressTrackProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const isComplete = clamped >= 100;

  if (variant === 'compact') {
    return (
      <div className={className}>
        {(currentValueLabel || targetValueLabel) && (
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#9CA3AF]">{currentValueLabel}</span>
            <span
              className={`font-mono-num font-semibold ${
                isComplete ? 'text-[#B6F36A]' : 'text-[#F3F4F6]'
              }`}
            >
              {targetValueLabel ?? `${clamped}%`}
            </span>
          </div>
        )}
        <div className="relative h-2.5 w-full rounded-full bg-[#090D1A] border border-[#8B5CF6]/25 p-[1.5px] overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.75)]">
          {/* Subtle milestone notch lines */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/10 z-10"
            aria-hidden="true"
          />
          <div
            className="relative h-full rounded-full transition-all duration-500 ease-out overflow-hidden"
            style={{
              width: `${clamped}%`,
              background:
                'linear-gradient(90deg, #6D28D9 0%, #8B5CF6 52%, #B6F36A 100%)',
              boxShadow: isComplete
                ? '0 0 14px rgba(182, 243, 106, 0.72)'
                : '0 0 10px rgba(139, 92, 246, 0.5)',
            }}
          >
            {clamped > 6 && (
              <div
                className="sq-xp-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {(currentValueLabel || targetValueLabel) && (
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-sm sm:text-base font-bold text-[#F3F4F6]">
              {currentValueLabel}
            </span>
            {targetValueLabel && (
              <span className="font-mono-num text-xs text-[#9CA3AF]">
                / {targetValueLabel}
              </span>
            )}
          </div>
          <span
            className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded-md border ${
              isComplete
                ? 'bg-[#B6F36A]/15 text-[#B6F36A] border-[#B6F36A]/50 shadow-[0_0_12px_rgba(182,243,106,0.3)]'
                : 'bg-[#8B5CF6]/15 text-[#DDD6FE] border-[#8B5CF6]/35'
            }`}
          >
            {clamped}%
          </span>
        </div>
      )}

      {/* Recessed luminous XP rail */}
      <div className="relative pt-1 pb-5">
        <div
          className={`relative h-3.5 w-full rounded-full bg-[#080C18] border p-[2px] overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)] ${
            isComplete
              ? 'border-[#B6F36A]/65 shadow-[0_0_18px_-3px_rgba(182,243,106,0.5)]'
              : 'border-[#8B5CF6]/35'
          }`}
        >
          {/* Illuminated fill */}
          <div
            className="relative h-full rounded-full transition-all duration-700 ease-out overflow-hidden"
            style={{
              width: `${clamped}%`,
              background:
                'linear-gradient(90deg, #5B21B6 0%, #8B5CF6 48%, #A3E635 84%, #B6F36A 100%)',
              boxShadow: isComplete
                ? '0 0 18px rgba(182, 243, 106, 0.85)'
                : '0 0 14px rgba(139, 92, 246, 0.65)',
            }}
          >
            {clamped > 4 && (
              <div
                className="sq-xp-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        {/* Milestone nodes */}
        {showMilestones && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-3.5">
            {MILESTONES.map((m) => {
              const reached = clamped >= m.at;
              const isApex = m.at === 100;
              return (
                <div
                  key={m.at}
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${m.at}%` }}
                >
                  <span
                    className={`mt-[3px] block rotate-45 transition-all duration-300 ${
                      isApex ? 'w-3 h-3 rounded-[2px]' : 'w-2 h-2 rounded-[1.5px]'
                    } ${
                      reached
                        ? 'bg-[#B6F36A] border border-[#0B0F1E] shadow-[0_0_10px_rgba(182,243,106,0.9)]'
                        : 'bg-[#1F2937] border border-[#8B5CF6]/45'
                    }`}
                  />
                  <span
                    className={`mt-2 font-mono-num text-[10px] font-semibold tracking-tight ${
                      reached ? 'text-[#B6F36A]' : 'text-[#6B7280]'
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {helperLabel && (
        <p className="text-xs text-[#9CA3AF] mt-0.5">{helperLabel}</p>
      )}
    </div>
  );
}
