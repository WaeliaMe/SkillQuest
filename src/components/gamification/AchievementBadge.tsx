import React, { useId } from 'react';
import { Lock } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedAchievement } from '../../data/catalog';
import { getUiCopy } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { Achievement, BadgeRarity, LearningLanguage } from '../../types/skillquest';

export function translateRarity(rarity: BadgeRarity, language: LearningLanguage): string {
  const map: Record<BadgeRarity, Record<LearningLanguage, string>> = {
    Common: { en: 'Common', ar: 'شائع', fr: 'Commun', es: 'Común', de: 'Gewöhnlich', tr: 'Yaygın' },
    Rare: { en: 'Rare', ar: 'نادر', fr: 'Rare', es: 'Raro', de: 'Selten', tr: 'Nadir' },
    Epic: { en: 'Epic', ar: 'ملحمي', fr: 'Épique', es: 'Épico', de: 'Episch', tr: 'Destansı' },
    Legendary: { en: 'Legendary', ar: 'أسطوري', fr: 'Légendaire', es: 'Legendario', de: 'Legendär', tr: 'Efsanevi' },
  };
  return translateTriOrMulti(language, map[rarity]);
}

export interface RarityTheme {
  label: string;
  rimStart: string;
  rimMid: string;
  rimEnd: string;
  coreStart: string;
  coreEnd: string;
  accent: string;
  tagClass: string;
  cardBorder: string;
  cardBg: string;
  glow: string;
  gemColor: string;
}

export const RARITY_THEMES: Record<BadgeRarity, RarityTheme> = {
  Common: {
    label: 'Common',
    rimStart: '#F3F4F6',
    rimMid: '#9CA3AF',
    rimEnd: '#4B5563',
    coreStart: '#1F2937',
    coreEnd: '#0F172A',
    accent: '#E5E7EB',
    tagClass: 'bg-slate-400/15 text-slate-200 border-slate-300/35',
    cardBorder: 'border-slate-400/35',
    cardBg: 'from-slate-500/15 via-[#151D35]/95 to-[#0D1326]',
    glow: 'rgba(203, 213, 225, 0.3)',
    gemColor: '#CBD5E1',
  },
  Rare: {
    label: 'Rare',
    rimStart: '#BAE6FD',
    rimMid: '#3B82F6',
    rimEnd: '#1D4ED8',
    coreStart: '#172554',
    coreEnd: '#0B1226',
    accent: '#60A5FA',
    tagClass: 'bg-blue-500/20 text-blue-200 border-blue-400/45',
    cardBorder: 'border-blue-400/45',
    cardBg: 'from-blue-500/20 via-[#131D3A]/95 to-[#0B1226]',
    glow: 'rgba(59, 130, 246, 0.45)',
    gemColor: '#60A5FA',
  },
  Epic: {
    label: 'Epic',
    rimStart: '#E9D5FF',
    rimMid: '#8B5CF6',
    rimEnd: '#5B21B6',
    coreStart: '#2E1065',
    coreEnd: '#111827',
    accent: '#C4B5FD',
    tagClass: 'bg-[#8B5CF6]/20 text-[#DDD6FE] border-[#A78BFA]/50',
    cardBorder: 'border-[#8B5CF6]/55',
    cardBg: 'from-[#8B5CF6]/22 via-[#1A163A]/95 to-[#0E1326]',
    glow: 'rgba(139, 92, 246, 0.55)',
    gemColor: '#A78BFA',
  },
  Legendary: {
    label: 'Legendary',
    rimStart: '#FEF08A',
    rimMid: '#F59E0B',
    rimEnd: '#B45309',
    coreStart: '#3B230B',
    coreEnd: '#14111E',
    accent: '#FDE047',
    tagClass: 'bg-amber-400/20 text-amber-200 border-amber-300/55',
    cardBorder: 'border-amber-300/55',
    cardBg: 'from-amber-400/20 via-[#22192A]/95 to-[#101324]',
    glow: 'rgba(245, 158, 11, 0.55)',
    gemColor: '#FBBF24',
  },
};

export function BadgeArtworkSvg({
  artwork,
  rarity,
  unlocked,
  size = 'md',
}: {
  artwork: Achievement['artwork'];
  rarity: BadgeRarity;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const uid = useId().replace(/:/g, '');
  const theme = RARITY_THEMES[rarity];

  const rimStart = unlocked ? theme.rimStart : '#6B7280';
  const rimMid = unlocked ? theme.rimMid : '#374151';
  const rimEnd = unlocked ? theme.rimEnd : '#1F2937';
  const coreStart = unlocked ? theme.coreStart : '#151B2E';
  const coreEnd = unlocked ? theme.coreEnd : '#090D18';
  const accent = unlocked ? theme.accent : '#4B5563';
  const secondary = unlocked
    ? rarity === 'Legendary'
      ? '#FDE047'
      : '#B6F36A'
    : '#374151';

  const sizeClass =
    size === 'sm'
      ? 'w-12 h-12'
      : size === 'lg'
      ? 'w-20 h-20'
      : size === 'xl'
      ? 'w-28 h-28'
      : 'w-16 h-16';

  return (
    <div
      className={`relative shrink-0 ${sizeClass}`}
      style={{
        filter: unlocked ? `drop-shadow(0 8px 18px ${theme.glow})` : 'none',
      }}
    >
      <svg viewBox="0 0 96 96" fill="none" className="w-full h-full">
        <defs>
          <linearGradient id={`ab-rim-${uid}`} x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rimStart} />
            <stop offset="50%" stopColor={rimMid} />
            <stop offset="100%" stopColor={rimEnd} />
          </linearGradient>
          <linearGradient id={`ab-core-${uid}`} x1="48" y1="14" x2="48" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={coreStart} />
            <stop offset="100%" stopColor={coreEnd} />
          </linearGradient>
        </defs>

        {/* Flanking metallic laurel wings for Rare / Epic / Legendary */}
        {(rarity === 'Legendary' || rarity === 'Epic' || rarity === 'Rare') && (
          <g opacity={unlocked ? 0.92 : 0.35}>
            <path
              d="M21 63c-7-5-11-14-10-25 4 3 6 7 7 11-4-6-4-14-2-21 4 4 6 8 7 13M75 63c7-5 11-14 10-25-4 3-6 7-7 11 4-6 4-14 2-21-4 4-6 8-7 13"
              stroke={`url(#ab-rim-${uid})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Outer sculpted shield/hexagon silhouette */}
        {rarity === 'Legendary' ? (
          <path
            d="M48 10L74 22v25c0 17-10.5 29-26 36-15.5-7-26-19-26-36V22L48 10z"
            fill={`url(#ab-core-${uid})`}
            stroke={`url(#ab-rim-${uid})`}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M48 11l27 15.6v32.8L48 75 21 59.4V26.6L48 11z"
            fill={`url(#ab-core-${uid})`}
            stroke={`url(#ab-rim-${uid})`}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
        )}

        {/* Inner metallic bevel */}
        <circle
          cx="48"
          cy="45"
          r="21"
          stroke={rimStart}
          strokeOpacity={unlocked ? 0.32 : 0.14}
          strokeWidth="1.2"
          strokeDasharray="3 2.5"
        />

        {/* 12 Unique Center Artworks */}
        {artwork === 'compass' && (
          <g>
            <path d="M59 33l-6.5 14.5L38 54l6.5-14.5L59 33z" fill={accent} fillOpacity={0.35} stroke={accent} strokeWidth="1.6" />
            <path d="M59 33l-6.5 14.5-8-8L59 33z" fill={secondary} />
            <circle cx="48" cy="44" r="2.6" fill={unlocked ? '#F3F4F6' : '#4B5563'} />
          </g>
        )}

        {artwork === 'spark' && (
          <g>
            <circle cx="48" cy="45" r="13" stroke={accent} strokeWidth="1.6" strokeOpacity="0.6" />
            <circle cx="48" cy="45" r="7" stroke={accent} strokeWidth="1.5" />
            <circle cx="48" cy="45" r="2.5" fill={secondary} />
            <path d="M57 35l-9 10" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {artwork === 'tome' && (
          <g>
            <path d="M48 56l-13-6.5V35l13 6.5V56z" fill={accent} fillOpacity="0.45" stroke={rimStart} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M48 56l13-6.5V35l-13 6.5V56z" fill={accent} fillOpacity="0.7" stroke={rimStart} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M48 31l13 4-13 6.5L35 35l13-4z" fill={secondary} fillOpacity="0.9" />
          </g>
        )}

        {artwork === 'flame' && (
          <g>
            <path
              d="M49.5 26c.6 5.2-2.6 8.5-5.2 11.3-2.8 3-5.3 6.2-5.3 11 0 5.4 4.1 9.7 9.4 9.7 5.6 0 9.6-4.3 9.6-10 0-4.4-2.1-8.5-5.2-11.2.1 2.2-.9 3.6-2.2 4.3.7-4.4.4-9.8-1.1-15.1z"
              fill={accent}
              fillOpacity={unlocked ? 0.85 : 0.3}
              stroke={rimStart}
              strokeWidth="1.3"
            />
            <path
              d="M48 40c.3 2.4-1.4 3.8-2.6 5.1-1.3 1.4-2.4 2.8-2.4 4.9 0 2.7 2.2 4.8 5 4.8 2.9 0 5-2.1 5-5 0-2.7-1.9-5.4-5-9.8z"
              fill={secondary}
            />
          </g>
        )}

        {artwork === 'nexus' && (
          <g>
            <rect x="37" y="34" width="22" height="22" rx="4" stroke={accent} strokeWidth="1.8" fill={accent} fillOpacity="0.2" />
            <path d="M42 29v5M48 29v5M54 29v5M42 56v5M48 56v5M54 56v5M32 39h5M32 45h5M32 51h5M59 39h5M59 45h5M59 51h5" stroke={rimStart} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M48 39l5 6-5 6-5-6 5-6z" fill={secondary} />
          </g>
        )}

        {artwork === 'rocket' && (
          <g>
            <path
              d="M48 26c5.5 4.5 8 11 8 18.5l-8 4-8-4c0-7.5 2.5-14 8-18.5z"
              fill={accent}
              fillOpacity="0.85"
              stroke={rimStart}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="39" r="3" fill={secondary} />
            <path d="M40 44l-4 6h5M56 44l4 6h-5M46 50l2 7 2-7" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {artwork === 'phoenix' && (
          <g>
            <path
              d="M48 27l3 8 11-4-6 10 8 4-11 2-5 11-5-11-11-2 8-4-6-10 11 4 3-8z"
              fill={accent}
              fillOpacity={0.75}
              stroke={rimStart}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="43" r="3.2" fill={secondary} />
          </g>
        )}

        {artwork === 'folio' && (
          <g>
            <path d="M48 58l-14-7 14-7 14 7-14 7z" fill={accent} fillOpacity="0.35" stroke={accent} strokeWidth="1.4" />
            <path d="M48 50l-14-7 14-7 14 7-14 7z" fill={accent} fillOpacity="0.65" stroke={rimStart} strokeWidth="1.4" />
            <path d="M48 42l-14-7 14-7 14 7-14 7z" fill={secondary} />
          </g>
        )}

        {artwork === 'pulse' && (
          <g>
            <rect x="35" y="46" width="5" height="10" rx="1.5" fill={accent} fillOpacity="0.7" />
            <rect x="44" y="40" width="5" height="16" rx="1.5" fill={accent} />
            <rect x="53" y="33" width="5" height="23" rx="1.5" fill={secondary} />
            <path d="M35 41l10-6 11-7" stroke={rimStart} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {artwork === 'pathfinder' && (
          <g>
            <path d="M32 55l10-13 5 6 7-10 10 17H32z" fill={accent} fillOpacity="0.45" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M48 25l2.2 4.4 4.8.7-3.5 3.4.8 4.8L48 36l-4.3 2.3.8-4.8-3.5-3.4 4.8-.7L48 25z" fill={secondary} />
          </g>
        )}

        {artwork === 'practitioner' && (
          <g>
            <path d="M34 52l4-16 10 7 10-7 4 16H34z" fill={accent} fillOpacity="0.75" stroke={rimStart} strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="48" cy="30" r="3" fill={secondary} />
            <rect x="35" y="55" width="26" height="4" rx="2" fill={secondary} />
          </g>
        )}

        {artwork === 'vanguard' && (
          <g>
            <path d="M48 25l5 11 12 1.6-8.8 8.3 2.2 12L48 52l-10.4 5.9 2.2-12-8.8-8.3L43 36l5-11z" fill={secondary} stroke={rimStart} strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="48" cy="44" r="4" fill={coreEnd} stroke={rimStart} strokeWidth="1.4" />
          </g>
        )}
      </svg>

      {!unlocked && size !== 'xl' && (
        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#111827] border border-white/20 flex items-center justify-center text-[#9CA3AF]">
          <Lock className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}

interface AchievementBadgeProps {
  achievement: Achievement;
  unlocked: boolean;
  compact?: boolean;
}

export function AchievementBadge({
  achievement,
  unlocked,
  compact = false,
}: AchievementBadgeProps) {
  const { preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const localized = getLocalizedAchievement(achievement, preferredLanguage);
  const theme = RARITY_THEMES[achievement.rarity];
  const rarityLabel = translateRarity(achievement.rarity, preferredLanguage);

  if (compact) {
    return (
      <div
        className={`rounded-xl p-3.5 border transition-all flex items-center gap-3.5 ${
          unlocked
            ? `bg-[#151D36]/90 ${theme.cardBorder} shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)]`
            : 'bg-[#0F1526]/70 border-white/10 opacity-70'
        }`}
      >
        <BadgeArtworkSvg
          artwork={achievement.artwork}
          rarity={achievement.rarity}
          unlocked={unlocked}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                unlocked ? theme.tagClass : 'bg-white/5 text-[#6B7280] border-white/10'
              }`}
            >
              {rarityLabel}
            </span>
            <span
              className={`text-[11px] font-mono-num font-bold ${
                unlocked ? 'text-[#B6F36A]' : 'text-[#6B7280]'
              }`}
            >
              +{achievement.xpBonus} {ui.common.xp}
            </span>
          </div>
          <p className="text-xs font-semibold text-[#F3F4F6] truncate mt-1">
            {localized.title}
          </p>
          <p className="text-[11px] text-[#9CA3AF] truncate">{localized.criteriaLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 border relative overflow-hidden transition-all ${
        unlocked
          ? `bg-gradient-to-br ${theme.cardBg} ${theme.cardBorder} shadow-[0_14px_30px_-14px_rgba(0,0,0,0.8)]`
          : 'bg-[#0E1323]/80 border-white/10 opacity-75'
      }`}
    >
      {unlocked && (
        <div
          className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-30"
          style={{ background: theme.rimMid }}
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 flex items-start gap-4">
        <BadgeArtworkSvg
          artwork={achievement.artwork}
          rarity={achievement.rarity}
          unlocked={unlocked}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${
                unlocked ? theme.tagClass : 'bg-white/5 text-[#6B7280] border-white/10'
              }`}
            >
              {rarityLabel}
            </span>
            <span
              className={`text-xs font-mono-num font-bold px-2 py-0.5 rounded border ${
                unlocked
                  ? 'bg-[#B6F36A]/15 text-[#B6F36A] border-[#B6F36A]/40'
                  : 'bg-white/5 text-[#6B7280] border-white/10'
              }`}
            >
              +{achievement.xpBonus} {ui.common.xp}
            </span>
          </div>

          <h3 className="text-sm font-bold text-[#F3F4F6] mt-2">{localized.title}</h3>
          <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
            {localized.description}
          </p>

          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
            <span className="text-[#9CA3AF]">{localized.criteriaLabel}</span>
            <span
              className={`font-semibold ${
                unlocked ? 'text-[#B6F36A]' : 'text-[#6B7280]'
              }`}
            >
              {unlocked ? ui.common.unlocked : ui.common.locked}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
