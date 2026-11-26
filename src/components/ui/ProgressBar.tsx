import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  tone?: 'lime' | 'purple';
  heightClass?: string;
  label?: string;
}

export function ProgressBar({
  value,
  tone = 'lime',
  heightClass = 'h-2',
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillStyle =
    tone === 'lime'
      ? 'bg-[#B6F36A] shadow-[0_0_12px_rgba(182,243,106,0.35)]'
      : 'bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.35)]';

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
      className={`w-full overflow-hidden rounded-full bg-[#0B101D] border border-white/10 ${heightClass}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${fillStyle}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
