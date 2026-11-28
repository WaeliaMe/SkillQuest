import React from 'react';
import { normalizeCategoryId } from '../../data/taxonomy';
import { AnySkillCategoryId } from '../../types/skillquest';

export type IconTone = 'purple' | 'blue' | 'emerald' | 'amber' | 'indigo' | 'lime';

interface IconTileProps {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tone?: IconTone;
  size?: 'sm' | 'md' | 'lg';
}

const TONE_CLASSES: Record<IconTone, string> = {
  purple:
    'from-[#8B5CF6]/30 to-[#5B21B6]/35 border-[#A78BFA]/45 text-[#C4B5FD] shadow-[0_0_18px_-4px_rgba(139,92,246,0.45)]',
  blue:
    'from-sky-500/25 to-blue-700/35 border-sky-400/45 text-sky-300 shadow-[0_0_18px_-4px_rgba(56,189,248,0.35)]',
  emerald:
    'from-emerald-500/25 to-teal-700/35 border-emerald-400/45 text-emerald-300 shadow-[0_0_18px_-4px_rgba(52,211,153,0.35)]',
  amber:
    'from-amber-500/25 to-orange-700/35 border-amber-400/45 text-amber-300 shadow-[0_0_18px_-4px_rgba(251,191,36,0.35)]',
  indigo:
    'from-indigo-500/25 to-violet-700/35 border-indigo-400/45 text-indigo-300 shadow-[0_0_18px_-4px_rgba(129,140,248,0.35)]',
  lime:
    'from-[#B6F36A]/25 to-lime-700/30 border-[#B6F36A]/45 text-[#B6F36A] shadow-[0_0_18px_-4px_rgba(182,243,106,0.35)]',
};

export function getCategoryIconTone(categoryId: AnySkillCategoryId | string): IconTone {
  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'artificial-intelligence':
    case 'design-creativity':
    case '3d-animation':
      return 'purple';
    case 'digital-marketing':
    case 'cloud-infrastructure':
    case 'data-analytics':
      return 'blue';
    case 'languages-communication':
    case 'science-research':
    case 'productivity-personal':
      return 'emerald';
    case 'entrepreneurship-pm':
    case 'finance-business':
    case 'ecommerce':
    case 'sales-negotiation':
      return 'amber';
    case 'programming-software':
    case 'cybersecurity':
    case 'blockchain-web3':
    case 'engineering-robotics':
      return 'indigo';
    case 'sports-fitness':
    case 'content-media':
    case 'architecture-spatial':
      return 'lime';
    default:
      return 'purple';
  }
}

export function IconTile({ icon: Icon, tone = 'purple', size = 'md' }: IconTileProps) {
  const boxSize =
    size === 'lg'
      ? 'w-12 h-12 rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'lg' ? 'w-6 h-6' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      className={`bg-gradient-to-br border flex items-center justify-center shrink-0 ${boxSize} ${TONE_CLASSES[tone]}`}
      aria-hidden="true"
    >
      <Icon className={iconSize} strokeWidth={1.75} />
    </div>
  );
}
