import React, { useId } from 'react';

interface SkillQuestLogoProps {
  variant?: 'horizontal' | 'app-icon' | 'icon-only';
  size?: 'sm' | 'md' | 'lg';
}

export function SkillQuestLogo({
  variant = 'horizontal',
  size = 'md',
}: SkillQuestLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradMain = `sq-grad-main-${uid}`;
  const gradAccent = `sq-grad-accent-${uid}`;
  const gradTile = `sq-grad-tile-${uid}`;

  const iconSizeClass =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSizeClass =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg md:text-xl';

  const emblemSvg = (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${iconSizeClass} shrink-0`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMain} x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="48%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id={gradAccent} x1="10" y1="14" x2="30" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <path
        d="M20.2 5L9.5 11.1C8.3 11.8 7.5 13.1 7.5 14.5V18.8L20 26L27.2 21.9L14.5 14.6L20.2 11.3L28.5 16L32.5 13.7V11.8L20.2 5Z"
        fill={`url(#${gradMain})`}
      />
      <path
        d="M19.8 35L30.5 28.9C31.7 28.2 32.5 26.9 32.5 25.5V21.2L20 14L12.8 18.1L25.5 25.4L19.8 28.7L11.5 24L7.5 26.3V28.2L19.8 35Z"
        fill={`url(#${gradAccent})`}
      />
      <path
        d="M33.5 4.2L34.4 6.6L36.8 7.5L34.4 8.4L33.5 10.8L32.6 8.4L30.2 7.5L32.6 6.6L33.5 4.2Z"
        fill="#B6F36A"
      />
    </svg>
  );

  if (variant === 'icon-only') {
    return <span className="inline-flex items-center justify-center shrink-0">{emblemSvg}</span>;
  }

  if (variant === 'app-icon') {
    const tilePad = size === 'lg' ? 'p-3.5 rounded-2xl' : 'p-2 rounded-xl';
    return (
      <span
        id={gradTile}
        className={`inline-flex items-center justify-center shrink-0 border border-[#C4B5FD]/40 bg-gradient-to-br from-[#8B5CF6]/45 via-[#4C1D95]/60 to-[#111827] shadow-[0_0_24px_rgba(139,92,246,0.45)] ${tilePad}`}
      >
        {emblemSvg}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {emblemSvg}
      <span className={`font-display font-bold tracking-tight leading-none ${textSizeClass}`}>
        <span className="text-[#F3F4F6]">Skill</span>
        <span className="text-[#A78BFA]">Quest</span>
      </span>
    </span>
  );
}
