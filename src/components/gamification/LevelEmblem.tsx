import React, { useId } from 'react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedRankTier, getRankTierInfo, XP_PER_LEVEL } from '../../data/catalog';
import { getUiCopy } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { RankTierId } from '../../types/skillquest';
import { getRankBadgeImagePath } from '../ui/AssetKitPrimitives';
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
  const palette = TIER_PALETTES[tierId];
  const badgeSrc = getRankBadgeImagePath(tierId);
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
      <img
        src={badgeSrc}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-contain"
      />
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
  const { preferredLanguage } = useSkillQuest();
  const copy = getUiCopy(preferredLanguage);
  const rank = getLocalizedRankTier(getRankTierInfo(level), preferredLanguage);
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
      aria-label={`${copy.common.level} ${level} ${rank.label}`}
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
            <path d="M18 92l-8-14 6-11 7 15-5 10z" fill="#A78BFA" fillOpacity="0.85" stroke="#EDE9FE" strokeWidth="1" />
            <path d="M162 92l8-14-6-11-7 15 5 10z" fill="#A78BFA" fillOpacity="0.85" stroke="#EDE9FE" strokeWidth="1" />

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

            <path
              d="M66 35l5-17 11 9 8-15 8 15 11-9 5 17H66z"
              fill={rank.id === 'expert' || rank.id === 'master' ? `url(#hero-gold-${uid})` : '#C084FC'}
              stroke="#FEF08A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="90" cy="12" r="3" fill="#B6F36A" />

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
            {copy.common.level}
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
  const { preferredLanguage } = useSkillQuest();
  const copy = getUiCopy(preferredLanguage);
  const rank = getLocalizedRankTier(getRankTierInfo(level), preferredLanguage);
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
                  {rank.label}
                </span>
                <span className="text-[11px] font-mono-num text-[#9CA3AF]">{rank.rangeLabel}</span>
              </div>
              <p className="text-lg font-bold text-[#F3F4F6] mt-1">
                {copy.common.level} {level} · {rank.subtitle}
              </p>
              <p className="text-xs text-[#9CA3AF] font-mono-num mt-0.5 tabular-nums">
                {xp.toLocaleString()} {copy.common.xp}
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
                  {rank.label}
                </span>
                <span className="text-xs font-mono-num text-[#9CA3AF]">
                  {rank.rangeLabel} · {rank.subtitle}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#F3F4F6] mt-1.5">
                {copy.common.level} {level}{' '}
                <span className="text-[#9CA3AF] font-normal text-sm tabular-nums">
                  ({xp.toLocaleString()} {copy.common.xp})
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
            targetValueLabel={translateTriOrMulti(preferredLanguage, {
              en: `${XP_PER_LEVEL.toLocaleString()} XP to Lv. ${level + 1}`,
              ar: `${XP_PER_LEVEL.toLocaleString()} XP للمستوى ${level + 1}`,
              fr: `${XP_PER_LEVEL.toLocaleString()} XP pour Nv. ${level + 1}`,
              es: `${XP_PER_LEVEL.toLocaleString()} XP al Nv. ${level + 1}`,
              de: `${XP_PER_LEVEL.toLocaleString()} XP bis Lv. ${level + 1}`,
              tr: `Sv. ${level + 1} için ${XP_PER_LEVEL.toLocaleString()} XP`,
            })}
            helperLabel={translateTriOrMulti(preferredLanguage, {
              en: `${xpNeededForNext.toLocaleString()} XP needed to reach Level ${level + 1}`,
              ar: `تحتاج إلى ${xpNeededForNext.toLocaleString()} نقطة خبرة للوصول إلى المستوى ${level + 1}`,
              fr: `${xpNeededForNext.toLocaleString()} XP requis pour le niveau ${level + 1}`,
              es: `Faltan ${xpNeededForNext.toLocaleString()} XP para el Nivel ${level + 1}`,
              de: `Noch ${xpNeededForNext.toLocaleString()} XP bis Level ${level + 1}`,
              tr: `Seviye ${level + 1} için ${xpNeededForNext.toLocaleString()} XP gerekli`,
            })}
          />
        </div>
      </div>
    </div>
  );
}
