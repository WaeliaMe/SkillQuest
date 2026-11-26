import React, { useId } from 'react';
import { getRankTierInfo, XP_PER_LEVEL } from '../../data/catalog';
import { RankTierId } from '../../types/skillquest';
import { XpProgressTrack } from './XpProgressTrack';

export interface TierPalette {
  rimTop: string;
  rimMid: string;
  rimBottom: string;
  coreTop: string;
  coreBottom: string;
  accent: string;
  secondaryGlow: string;
  glow: string;
  badgeClass: string;
  cardBorder: string;
}

export const TIER_PALETTES: Record<RankTierId, TierPalette> = {
  starter: {
    rimTop: '#FDE68A',
    rimMid: '#A88267',
    rimBottom: '#4E3729',
    coreTop: '#33251F',
    coreBottom: '#151828',
    accent: '#B6F36A',
    secondaryGlow: 'rgba(182, 243, 106, 0.35)',
    glow: 'rgba(168, 130, 103, 0.45)',
    badgeClass: 'bg-[#A88267]/15 text-[#FDE68A] border-[#A88267]/45',
    cardBorder: 'border-[#A88267]/35',
  },
  explorer: {
    rimTop: '#E0F2FE',
    rimMid: '#3B82F6',
    rimBottom: '#1E3A8A',
    coreTop: '#1E3A8A',
    coreBottom: '#0D152E',
    accent: '#38BDF8',
    secondaryGlow: 'rgba(56, 189, 248, 0.45)',
    glow: 'rgba(59, 130, 246, 0.55)',
    badgeClass: 'bg-[#3B82F6]/20 text-[#BAE6FD] border-[#38BDF8]/50',
    cardBorder: 'border-[#38BDF8]/40',
  },
  specialist: {
    rimTop: '#F5D0FE',
    rimMid: '#8B5CF6',
    rimBottom: '#4C1D95',
    coreTop: '#3B157A',
    coreBottom: '#11142D',
    accent: '#C4B5FD',
    secondaryGlow: 'rgba(139, 92, 246, 0.6)',
    glow: 'rgba(139, 92, 246, 0.65)',
    badgeClass: 'bg-[#8B5CF6]/25 text-[#EDE9FE] border-[#A855F7]/60',
    cardBorder: 'border-[#A855F7]/55',
  },
  expert: {
    rimTop: '#FEF08A',
    rimMid: '#F59E0B',
    rimBottom: '#92400E',
    coreTop: '#451A03',
    coreBottom: '#141326',
    accent: '#FBBF24',
    secondaryGlow: 'rgba(251, 191, 36, 0.5)',
    glow: 'rgba(245, 158, 11, 0.6)',
    badgeClass: 'bg-[#F59E0B]/20 text-[#FEF08A] border-[#FBBF24]/55',
    cardBorder: 'border-[#FBBF24]/45',
  },
  master: {
    rimTop: '#FEF9C3',
    rimMid: '#F59E0B',
    rimBottom: '#78350F',
    coreTop: '#7F1D1D',
    coreBottom: '#18102A',
    accent: '#B6F36A',
    secondaryGlow: 'rgba(245, 158, 11, 0.58)',
    glow: 'rgba(251, 191, 36, 0.65)',
    badgeClass: 'bg-amber-400/20 text-amber-100 border-amber-300/55',
    cardBorder: 'border-amber-300/50',
  },
};

export interface RankTierEmblemProps {
  tierId: RankTierId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function RankTierEmblem({ tierId, size = 'md', className = '' }: RankTierEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const palette = TIER_PALETTES[tierId];
  const dim =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-20 h-20'
      : 'w-16 h-16';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${dim} ${className}`}
      style={{ filter: `drop-shadow(0 6px 14px ${palette.glow})` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
        <defs>
          <linearGradient id={`rt-rim-${uid}`} x1="14" y1="10" x2="86" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.rimTop} />
            <stop offset="50%" stopColor={palette.rimMid} />
            <stop offset="100%" stopColor={palette.rimBottom} />
          </linearGradient>
          <linearGradient id={`rt-core-${uid}`} x1="50" y1="14" x2="50" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.coreTop} />
            <stop offset="100%" stopColor={palette.coreBottom} />
          </linearGradient>
          <linearGradient id={`rt-sheen-${uid}`} x1="20" y1="14" x2="72" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Tier 1: Starter — Bronze faceted shield + glowing lime sprout */}
        {tierId === 'starter' && (
          <>
            <path
              d="M50 12L80 26v24c0 18-12 31-30 38C32 81 20 68 20 50V26L50 12z"
              fill={`url(#rt-core-${uid})`}
              stroke={`url(#rt-rim-${uid})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path d="M50 18l23 11-23 23-23-23 23-11z" fill={`url(#rt-sheen-${uid})`} />
            <path
              d="M50 68V47M50 51c0-9-7-14-14-14 0 9 5 14 14 14zM50 47c0-10 7-15 15-15 0 10-5 15-15 15z"
              fill="#B6F36A"
              stroke="#ECFCCB"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Tier 2: Explorer — Cobalt metallic winged shield + compass star */}
        {tierId === 'explorer' && (
          <>
            <path
              d="M21 36L8 29l4 13-6 5 10 8 7-3M79 36l13-7-4 13 6 5-10 8-7-3"
              fill="#3B82F6"
              fillOpacity="0.4"
              stroke="#93C5FD"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M50 11L79 23v26c0 18-12 31-29 38-17-7-29-20-29-38V23L50 11z"
              fill={`url(#rt-core-${uid})`}
              stroke={`url(#rt-rim-${uid})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path d="M50 17l23 10-23 22-23-22 23-10z" fill={`url(#rt-sheen-${uid})`} />
            <path
              d="M50 28l5.5 14.5L70 48l-14.5 5.5L50 68l-5.5-14.5L30 48l14.5-5.5L50 28z"
              fill="#E0F2FE"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="48" r="3.2" fill="#3B82F6" />
          </>
        )}

        {/* Tier 3: Specialist — Royal amethyst faceted shield + stacked crystal layers */}
        {tierId === 'specialist' && (
          <>
            <path
              d="M50 9L82 25v24c0 19-13 32-32 40-19-8-32-21-32-40V25L50 9z"
              fill={`url(#rt-core-${uid})`}
              stroke={`url(#rt-rim-${uid})`}
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path
              d="M50 16l25 12v20c0 15-10 26-25 33-15-7-25-18-25-33V28l25-12z"
              fill="none"
              stroke="#E9D5FF"
              strokeOpacity="0.35"
              strokeWidth="1.4"
            />
            <path d="M50 16l25 12-25 22-25-22 25-12z" fill={`url(#rt-sheen-${uid})`} />
            <path d="M50 30l18 9-18 9-18-9 18-9z" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="1.2" />
            <path d="M32 48l18 9 18-9" stroke="#C4B5FD" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M32 57l18 9 18-9" stroke="#B6F36A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {/* Tier 4: Expert — Burnished gold winged crest + radiant star */}
        {tierId === 'expert' && (
          <>
            <path
              d="M22 34L6 24l6 14-7 6 11 9 8-4M78 34l16-10-6 14 7 6-11 9-8-4"
              fill="#F59E0B"
              fillOpacity="0.45"
              stroke="#FEF08A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M50 12L79 25v24c0 18-12 31-29 38-17-7-29-20-29-38V25L50 12z"
              fill={`url(#rt-core-${uid})`}
              stroke={`url(#rt-rim-${uid})`}
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path d="M50 18l23 10-23 22-23-22 23-10z" fill={`url(#rt-sheen-${uid})`} />
            <path
              d="M50 28l5.8 12.2 13.4 1.8-9.8 9.4 2.4 13.4L50 58.3l-11.8 6.5 2.4-13.4-9.8-9.4 13.4-1.8L50 28z"
              fill="#FEF08A"
              stroke="#D97706"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Tier 5: Master — Imperial gold & crimson crown + golden laurel wreath */}
        {tierId === 'master' && (
          <>
            <path
              d="M25 74c-10-7-15-20-12-34 3 4 7 7 10 9-2-6-1-13 2-18 4 5 7 9 8 13M75 74c10-7 15-20 12-34-3 4-7 7-10 9 2-6 1-13-2-18-4 5-7 9-8 13"
              stroke="#FBBF24"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M26 65l4-30 12 11 8-19 8 19 12-11 4 30H26z"
              fill="#991B1B"
              stroke={`url(#rt-rim-${uid})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M28 65l3.5-24 10.5 9.5 8-15 8 15 10.5-9.5L72 65H28z"
              fill={`url(#rt-sheen-${uid})`}
            />
            <rect x="25" y="65" width="50" height="8" rx="4" fill={`url(#rt-rim-${uid})`} />
            <circle cx="50" cy="24" r="3.6" fill="#FEF08A" />
            <circle cx="30" cy="32" r="2.8" fill="#FEF08A" />
            <circle cx="70" cy="32" r="2.8" fill="#FEF08A" />
            <circle cx="50" cy="54" r="4" fill="#B6F36A" stroke="#FEF9C3" strokeWidth="1.4" />
          </>
        )}
      </svg>
    </div>
  );
}

export interface LevelEmblemProps {
  level: number;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showLabel?: boolean;
  className?: string;
}

export function LevelEmblem({
  level,
  size = 'md',
  showLabel = false,
  className = '',
}: LevelEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const rank = getRankTierInfo(level);
  const palette = TIER_PALETTES[rank.id];
  const isHero = size === 'hero';

  const dimensions =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-20 h-20'
      : size === 'hero'
      ? 'w-44 h-44 sm:w-52 sm:h-52'
      : 'w-14 h-14';

  const numClass =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
      ? 'text-3xl'
      : size === 'hero'
      ? 'text-5xl sm:text-6xl'
      : 'text-xl';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center shrink-0 select-none ${dimensions} ${className}`}
      style={{ filter: `drop-shadow(0 10px 24px ${palette.glow})` }}
      aria-label={`Level ${level} ${rank.label} Emblem`}
    >
      <svg
        viewBox={isHero ? '0 0 180 160' : '0 0 100 100'}
        fill="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id={`rim-${uid}`} x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.rimTop} />
            <stop offset="50%" stopColor={palette.rimMid} />
            <stop offset="100%" stopColor={palette.rimBottom} />
          </linearGradient>
          <linearGradient id={`hero-gold-${uid}`} x1="50" y1="12" x2="130" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`wing-${uid}`} x1="16" y1="40" x2="72" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EDE9FE" />
            <stop offset="50%" stopColor={palette.rimMid} />
            <stop offset="100%" stopColor="#3B0764" />
          </linearGradient>
          <linearGradient id={`core-${uid}`} x1="50" y1="14" x2="50" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.coreTop} />
            <stop offset="100%" stopColor={palette.coreBottom} />
          </linearGradient>
          <linearGradient id={`sheen-${uid}`} x1="20" y1="12" x2="72" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {isHero ? (
          <>
            {/* Floating crystal shards */}
            <path d="M18 92l-8-14 6-11 7 15-5 10z" fill="#A78BFA" fillOpacity="0.85" stroke="#EDE9FE" strokeWidth="1" />
            <path d="M162 92l8-14-6-11-7 15 5 10z" fill="#A78BFA" fillOpacity="0.85" stroke="#EDE9FE" strokeWidth="1" />

            {/* Left & Right Layered Metallic Wings */}
            <path
              d="M52 54L18 36l9 18-13-4 14 17-12 2 18 14-8 6 24 6z"
              fill={`url(#wing-${uid})`}
              stroke="#DDD6FE"
              strokeOpacity="0.7"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M128 54l34-18-9 18 13-4-14 17 12 2-18 14 8 6-24 6z"
              fill={`url(#wing-${uid})`}
              stroke="#DDD6FE"
              strokeOpacity="0.7"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Crown Apex */}
            <path
              d="M66 35l5-17 11 9 8-15 8 15 11-9 5 17H66z"
              fill={rank.id === 'expert' || rank.id === 'master' ? `url(#hero-gold-${uid})` : '#C084FC'}
              stroke="#FEF08A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="90" cy="12" r="3" fill="#B6F36A" />

            {/* Outer Gold + Purple Faceted Shield */}
            <path
              d="M90 30l42 15v35c0 27-17 45-42 57-25-12-42-30-42-57V45l42-15z"
              fill={`url(#core-${uid})`}
              stroke={`url(#hero-gold-${uid})`}
              strokeWidth="4.8"
              strokeLinejoin="round"
            />
            <path
              d="M90 36l36 13v31c0 23-14 39-36 49-22-10-36-26-36-49V49l36-13z"
              fill="none"
              stroke={`url(#rim-${uid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M90 38l33 12-33 34-33-34 33-12z"
              fill={`url(#sheen-${uid})`}
            />
            {/* Bottom crystal jewel */}
            <path d="M90 128l7 8-7 9-7-9 7-8z" fill={palette.accent} stroke="#FEF08A" strokeWidth="1.2" />
          </>
        ) : (
          <>
            {rank.id === 'master' && (
              <>
                <circle cx="50" cy="50" r="46" stroke={palette.accent} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 4" />
                <path d="M50 4l9 10h13l-3 12 10 8-8 11 4 13-13 6-12 29-12-29-13-6 4-13-8-11 10-8-3-12h13L50 4z" fill={`url(#rim-${uid})`} fillOpacity="0.28" />
              </>
            )}

            {rank.id === 'expert' && (
              <path d="M12 36L4 48l10 10M88 36l8 12-10 10" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            )}

            {(rank.id === 'specialist' || rank.id === 'explorer') && (
              <path d="M16 28L8 44l9 9M84 28l8 16-9 9" stroke={palette.rimTop} strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            )}

            <path
              d="M50 7L84 20.5v28c0 21.8-14.2 35.8-34 44.5C30.2 84.3 16 70.3 16 48.5v-28L50 7z"
              fill={`url(#core-${uid})`}
              stroke={`url(#rim-${uid})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path
              d="M50 14.5L77 25.2v23.2c0 17.5-11 29.2-27 36.6-16-7.4-27-19.1-27-36.6V25.2L50 14.5z"
              fill="none"
              stroke={palette.rimTop}
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
            <path
              d="M50 14.5L77 25.2 50 51 23 25.2 50 14.5z"
              fill={`url(#sheen-${uid})`}
            />

            {rank.id === 'starter' && (
              <path d="M50 16l4 4-4 4-4-4 4-4z" fill={palette.accent} />
            )}
            {rank.id === 'explorer' && (
              <path d="M39 20l11-5 11 5-11 4-11-4z" fill={palette.accent} />
            )}
            {rank.id === 'specialist' && (
              <>
                <path d="M37 20l6-6 7 4 7-4 6 6-13 4-13-4z" fill={palette.accent} />
                <circle cx="50" cy="83" r="2.6" fill={palette.accent} />
              </>
            )}
            {rank.id === 'expert' && (
              <>
                <path d="M34 19l8-7 8 5 8-5 8 7-16 5-16-5z" fill={palette.accent} />
                <path d="M43 81l7 6 7-6" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
            {rank.id === 'master' && (
              <>
                <path d="M32 19l9-9 9 6 9-6 9 9-18 6-18-6z" fill="#FDE68A" />
                <circle cx="50" cy="11" r="2.8" fill="#B6F36A" />
                <path d="M41 81l9 7 9-7" stroke="#B6F36A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
          </>
        )}
      </svg>

      <div
        className={`absolute inset-0 z-10 flex flex-col items-center justify-center ${
          isHero ? 'pt-3' : 'mt-1'
        }`}
      >
        {(showLabel || isHero) && (
          <span className="font-display text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#DDD6FE]/90 mb-0.5">
            Level
          </span>
        )}
        <span
          className={`font-display font-extrabold text-[#F3F4F6] tracking-tight tabular-nums leading-none drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] ${numClass}`}
        >
          {level}
        </span>
      </div>
    </div>
  );
}

interface LevelRankCardProps {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
  onActionClick?: () => void;
  actionLabel?: string;
}

export function LevelRankCard({
  xp,
  level,
  xpIntoLevel,
  xpNeededForNext,
  progressPercent,
  onActionClick,
  actionLabel,
}: LevelRankCardProps) {
  const rank = getRankTierInfo(level);
  const palette = TIER_PALETTES[rank.id];

  return (
    <div className="sq-card rounded-2xl p-5 sm:p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full blur-3xl opacity-35"
        style={{ background: palette.rimMid }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <LevelEmblem level={level} size="lg" className="sq-float-slow" />
            <div className="sm:hidden">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${palette.badgeClass}`}
                >
                  {rank.label} Rank
                </span>
                <span className="text-[11px] font-mono-num text-[#9CA3AF]">{rank.rangeLabel}</span>
              </div>
              <p className="text-lg font-bold text-[#F3F4F6] mt-1">
                Level {level} · {rank.subtitle}
              </p>
              <p className="text-xs text-[#9CA3AF] font-mono-num mt-0.5">
                {xp.toLocaleString()} Total XP
              </p>
            </div>
          </div>
          {onActionClick && actionLabel && (
            <button
              type="button"
              onClick={onActionClick}
              className="sm:hidden sq-glass-btn text-xs font-semibold text-[#DDD6FE] px-3 py-2 rounded-lg shrink-0 min-h-[40px]"
            >
              {actionLabel}
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="hidden sm:flex items-center justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${palette.badgeClass}`}
                >
                  {rank.label} Rank
                </span>
                <span className="text-xs font-mono-num text-[#9CA3AF]">
                  {rank.rangeLabel} · {rank.subtitle}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#F3F4F6] mt-1.5">
                Level {level}{' '}
                <span className="text-[#9CA3AF] font-normal text-sm">
                  ({xp.toLocaleString()} Total XP)
                </span>
              </h2>
            </div>

            {onActionClick && actionLabel && (
              <button
                type="button"
                onClick={onActionClick}
                className="sq-glass-btn text-xs font-semibold text-[#DDD6FE] px-3 py-1.5 rounded-lg shrink-0"
              >
                {actionLabel}
              </button>
            )}
          </div>

          <XpProgressTrack
            variant="xp"
            percent={progressPercent}
            currentValueLabel={`${xpIntoLevel.toLocaleString()} XP`}
            targetValueLabel={`${XP_PER_LEVEL.toLocaleString()} XP to Lv. ${level + 1}`}
            helperLabel={`${xpNeededForNext.toLocaleString()} XP needed to reach Level ${level + 1}`}
          />
        </div>
      </div>
    </div>
  );
}
