import React, { useId } from 'react';
import { DifficultyLevel, SkillCategoryId } from '../../types/skillquest';

export type AssetIconName =
  | 'ai-brain-chip'
  | 'sq-emblem-3d'
  | 'target-growth'
  | 'chat-bubbles'
  | 'growth-pedestal'
  | 'code-laptop'
  | 'learn-books'
  | 'quest-checklist'
  | 'trophy-laurel'
  | 'badge-ribbon'
  | 'community'
  | 'rocket'
  | 'target'
  | 'project-layers'
  | 'code-tile'
  | 'growth-chart'
  | 'play-video'
  | 'clock'
  | 'calendar'
  | 'verified-shield'
  | 'certificate'
  | 'briefcase'
  | 'handshake'
  | 'lightbulb'
  | 'globe-orbit'
  | 'mountain-flag'
  | 'crown'
  | 'streak-flame'
  | 'wave-connector'
  | 'pedestal-3d'
  | 'mountain-range-3d';

interface AssetIconProps {
  name: AssetIconName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  glow?: 'purple' | 'lime' | 'gold' | 'none';
  dimmed?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<AssetIconProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-11 h-11',
  xl: 'w-14 h-14',
};

const GLOW_MAP: Record<NonNullable<AssetIconProps['glow']>, string> = {
  purple: 'drop-shadow-[0_4px_12px_rgba(139,92,246,0.48)]',
  lime: 'drop-shadow-[0_4px_12px_rgba(182,243,106,0.42)]',
  gold: 'drop-shadow-[0_4px_12px_rgba(251,191,36,0.45)]',
  none: '',
};

export function AssetIcon({
  name,
  size = 'md',
  glow = 'purple',
  dimmed = false,
  className = '',
}: AssetIconProps) {
  return (
    <img
      src={`/assets/extracted/${name}.png`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`object-contain select-none shrink-0 transition-transform duration-200 ${SIZE_MAP[size]} ${
        dimmed ? 'grayscale opacity-50' : GLOW_MAP[glow]
      } ${className}`}
    />
  );
}

interface PlatformStageProps {
  asset?: AssetIconName;
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  glow?: 'purple' | 'lime' | 'gold';
  float?: boolean;
  className?: string;
  assetClassName?: string;
}

const PLATFORM_DIMENSIONS = {
  sm: {
    wrap: 'w-28 h-24',
    asset: 'w-14 h-14 -mb-3',
    pedestal: 'w-24',
    shadow: 'w-14 h-3',
  },
  md: {
    wrap: 'w-32 h-28 sm:w-36 sm:h-32',
    asset: 'w-20 h-20 sm:w-22 sm:h-22 -mb-3.5',
    pedestal: 'w-28 sm:w-32',
    shadow: 'w-16 h-3.5',
  },
  lg: {
    wrap: 'w-44 h-40 sm:w-48 sm:h-44',
    asset: 'w-24 h-24 sm:w-28 sm:h-28 -mb-5',
    pedestal: 'w-40 sm:w-44',
    shadow: 'w-24 h-4',
  },
};

const PLATFORM_AURA = {
  purple: 'rgba(139, 92, 246, 0.55)',
  lime: 'rgba(182, 243, 106, 0.48)',
  gold: 'rgba(251, 191, 36, 0.52)',
};

export function PlatformStage({
  asset,
  children,
  size = 'md',
  glow = 'purple',
  float = true,
  className = '',
  assetClassName = '',
}: PlatformStageProps) {
  const dims = PLATFORM_DIMENSIONS[size];
  const auraColor = PLATFORM_AURA[glow];

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none shrink-0 ${dims.wrap} ${className}`}
    >
      {/* Ambient radial lighting above platform */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-[86%] h-[62%] rounded-full blur-2xl opacity-55"
        style={{ background: auraColor }}
      />

      {/* Floating 3D Icon or Custom Emblem */}
      <div
        className={`relative z-20 flex items-center justify-center ${
          float ? 'sq-float-slow' : ''
        } ${children ? '-mb-4' : dims.asset} ${assetClassName}`}
      >
        {children ? (
          children
        ) : asset ? (
          <img
            src={`/assets/extracted/${asset}.png`}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`w-full h-full object-contain ${GLOW_MAP[glow]}`}
          />
        ) : null}
      </div>

      {/* Contact shadow on top surface of 3D pedestal */}
      <div
        aria-hidden="true"
        className={`relative z-10 -mb-2.5 rounded-full bg-[#060916]/85 blur-[4px] ${dims.shadow}`}
      />

      {/* Extracted 3D Purple Glowing Circular Pedestal */}
      <img
        src="/assets/extracted/pedestal-3d.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`relative z-10 h-auto object-contain drop-shadow-[0_10px_22px_rgba(139,92,246,0.45)] ${dims.pedestal}`}
      />
    </div>
  );
}

export function MountainBackdrop({
  className = '',
  opacity = 0.55,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      <img
        src="/assets/extracted/mountain-range-3d.png"
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-cover object-bottom"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,13,30,0.4) 0%, transparent 35%, rgba(10,13,30,0.75) 100%)',
        }}
      />
    </div>
  );
}

export function getCategoryAssetName(categoryId: SkillCategoryId): AssetIconName {
  switch (categoryId) {
    case 'ai-productivity':
      return 'ai-brain-chip';
    case 'digital-marketing':
      return 'rocket';
    case 'professional-communication':
      return 'chat-bubbles';
    case 'business-entrepreneurship':
      return 'growth-pedestal';
    case 'technology-digital':
      return 'code-laptop';
    default:
      return 'target-growth';
  }
}

const CATEGORY_SHORT_LABELS: Record<SkillCategoryId, string> = {
  'ai-productivity': 'AI',
  'digital-marketing': 'Marketing',
  'professional-communication': 'Comms',
  'business-entrepreneurship': 'Business',
  'technology-digital': 'Tech',
};

export function KitCategoryBadge({
  categoryId,
  label,
  className = '',
}: {
  categoryId: SkillCategoryId;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-gradient-to-b from-[#3B2178]/85 to-[#22144B]/95 text-[#EDE9FE] border border-[#8B5CF6]/55 shadow-[0_0_12px_-4px_rgba(139,92,246,0.65)] whitespace-nowrap ${className}`}
    >
      {label ?? CATEGORY_SHORT_LABELS[categoryId]}
    </span>
  );
}

export function KitDifficultyBadge({
  difficulty,
  className = '',
}: {
  difficulty: DifficultyLevel;
  className?: string;
}) {
  const styles =
    difficulty === 'Beginner'
      ? 'from-[#28421B]/85 to-[#162614]/95 text-[#D9F99D] border-[#B6F36A]/55 shadow-[0_0_12px_-4px_rgba(182,243,106,0.5)]'
      : difficulty === 'Intermediate'
      ? 'from-[#3B2178]/85 to-[#22144B]/95 text-[#DDD6FE] border-[#A78BFA]/55 shadow-[0_0_12px_-4px_rgba(139,92,246,0.55)]'
      : 'from-[#5B184B]/85 to-[#2E0F2A]/95 text-[#FBCFE8] border-[#E879F9]/55 shadow-[0_0_12px_-4px_rgba(232,121,249,0.5)]';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gradient-to-b border whitespace-nowrap ${styles} ${className}`}
    >
      {difficulty}
    </span>
  );
}

export function KitStatChip({
  icon,
  label,
  tone = 'default',
  className = '',
}: {
  icon: AssetIconName;
  label: string;
  tone?: 'default' | 'lime' | 'purple';
  className?: string;
}) {
  const toneClasses =
    tone === 'lime'
      ? 'border-[#B6F36A]/40 bg-[#121A26]/90 text-[#D9F99D] shadow-[0_0_14px_-6px_rgba(182,243,106,0.45)]'
      : tone === 'purple'
      ? 'border-[#8B5CF6]/45 bg-[#161534]/90 text-[#EDE9FE] shadow-[0_0_14px_-6px_rgba(139,92,246,0.5)]'
      : 'border-[#8B5CF6]/30 bg-[#11152A]/90 text-[#E5E7EB]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-num font-semibold tabular-nums whitespace-nowrap ${toneClasses} ${className}`}
    >
      <AssetIcon name={icon} size="xs" glow="none" />
      <span>{label}</span>
    </span>
  );
}

export function KitCircularProgress({
  percent,
  size = 44,
  strokeWidth = 4.5,
  showLabel = true,
  className = '',
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={`kit-ring-${uid}`} x1="0" y1="0" x2={size} y2={size} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="65%" stopColor="#A3E635" />
            <stop offset="100%" stopColor="#B6F36A" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(139, 92, 246, 0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#kit-ring-${uid})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            filter: clamped > 0 ? 'drop-shadow(0 0 6px rgba(182, 243, 106, 0.45))' : undefined,
          }}
        />
      </svg>
      {showLabel && (
        <span className="absolute font-mono-num text-[10px] font-bold text-[#F3F4F6] tabular-nums">
          {clamped}%
        </span>
      )}
    </div>
  );
}
