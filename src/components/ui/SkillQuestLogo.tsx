import React from 'react';
import { AISTUDIO_ASSET_PATHS } from './AssetKitPrimitives';

interface SkillQuestLogoProps {
  variant?: 'horizontal' | 'app-icon' | 'icon-only';
  size?: 'sm' | 'md' | 'lg';
}

export function SkillQuestLogo({
  variant = 'horizontal',
  size = 'md',
}: SkillQuestLogoProps) {
  const iconSizeClass =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSizeClass =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base sm:text-lg' : 'text-lg md:text-xl';

  const emblemImg = (
    <img
      src={AISTUDIO_ASSET_PATHS.emblemS}
      alt=""
      aria-hidden="true"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`${iconSizeClass} shrink-0 object-contain drop-shadow-[0_0_12px_rgba(139,92,246,0.65)]`}
    />
  );

  if (variant === 'icon-only') {
    return <span className="inline-flex items-center justify-center shrink-0">{emblemImg}</span>;
  }

  if (variant === 'app-icon') {
    const tilePad = size === 'lg' ? 'p-3.5 rounded-2xl' : 'p-2 rounded-xl';
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 border border-[#C4B5FD]/40 bg-gradient-to-br from-[#8B5CF6]/35 via-[#4C1D95]/55 to-[#111827] shadow-[0_0_24px_rgba(139,92,246,0.45)] ${tilePad}`}
      >
        {emblemImg}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      {emblemImg}
      <span className={`font-display font-bold tracking-tight leading-none ${textSizeClass}`}>
        <span className="text-[#F3F4F6]">Skill</span>
        <span className="text-[#A78BFA]">Quest</span>
      </span>
    </span>
  );
}
