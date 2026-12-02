import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Lock,
  Sparkles,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import {
  LevelEmblem,
  RankTierEmblem,
  TIER_PALETTES,
} from '../components/gamification/LevelEmblem';
import {
  AssetIcon,
  AssetIconName,
  KitStatChip,
  MountainBackdrop,
  PlatformStage,
} from '../components/ui/AssetKitPrimitives';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import {
  getJourneyMilestones,
  getNextLevelRewards,
  RANK_TIER_DEFINITIONS,
  XP_PER_LEVEL,
} from '../data/catalog';
import { NextLevelRewardItem, RankTierId } from '../types/skillquest';

function JourneyMountainVisual({ progressRatio }: { progressRatio: number }) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0.08, Math.min(1, progressRatio));
  const climberY = 122 - clamped * 92;
  const climberX = 48 + clamped * 134;

  return (
    <div className="relative rounded-xl overflow-hidden border border-[#8B5CF6]/30 bg-[#0B0F21]">
      <svg viewBox="0 0 260 135" fill="none" className="w-full h-36 block" aria-hidden="true">
        <defs>
          <radialGradient id={`jm-sky-${uid}`} cx="0.72" cy="0.22" r="0.75">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#2E1065" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#090D1C" stopOpacity="0.95" />
          </radialGradient>
          <linearGradient id={`jm-trail-${uid}`} x1="36" y1="126" x2="188" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#B6F36A" />
          </linearGradient>
        </defs>
        <rect width="260" height="135" fill={`url(#jm-sky-${uid})`} />

        {/* Distant mountain peaks */}
        <path d="M0 112L46 66l36 28 46-44 48 34 38-58 46 62v47H0v-23z" fill="#181F3D" />
        <path d="M98 135l52-64 38-45 48 64 24 45H98z" fill="#231B4A" stroke="#7C3AED" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M0 135l34-40 42 18 44-32 44 54H0z" fill="#11172E" />

        {/* Glowing ascent path */}
        <path
          d="M36 126C78 118 96 104 114 92c18-12 34-14 48-30 10-12 18-24 26-34"
          stroke={`url(#jm-trail-${uid})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Summit Flag */}
        <path d="M188 28V12" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
        <path d="M188 12l16 5-16 6V12z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />

        {/* Path nodes */}
        <circle cx="64" cy="116" r="4" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="1.5" />
        <circle cx="114" cy="92" r="4.5" fill="#A855F7" stroke="#EDE9FE" strokeWidth="1.5" />
        <circle cx="158" cy="65" r="4.5" fill="#C084FC" stroke="#FEF08A" strokeWidth="1.5" />

        {/* Active learner beacon */}
        <circle cx={climberX} cy={climberY} r="9" fill="#B6F36A" fillOpacity="0.25" />
        <circle cx={climberX} cy={climberY} r="4.5" fill="#B6F36A" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function LevelsRanksPage() {
  const {
    profile,
    levelInfo,
    navigate,
    switchPersona,
    previewLevelUp,
    isSwitchingProfile,
  } = useSkillQuest();

  const [inspectedTierId, setInspectedTierId] = useState<RankTierId>(levelInfo.rank.id);

  useEffect(() => {
    setInspectedTierId(levelInfo.rank.id);
  }, [levelInfo.rank.id]);

  // Sync inspected tier automatically when persona changes
  const activeTierDef = useMemo(
    () =>
      RANK_TIER_DEFINITIONS.find((t) => t.id === inspectedTierId) ??
      RANK_TIER_DEFINITIONS.find((t) => t.id === levelInfo.rank.id) ??
      RANK_TIER_DEFINITIONS[0],
    [inspectedTierId, levelInfo.rank.id]
  );

  const journeyMilestones = useMemo(
    () => getJourneyMilestones(levelInfo.level),
    [levelInfo.level]
  );

  const nextLevelRewards = useMemo(
    () => getNextLevelRewards(levelInfo.level + 1, profile),
    [levelInfo.level, profile]
  );

  const levelsCompleted = Math.max(0, levelInfo.level - 1);
  const journeyProgressRatio = Math.min(1, levelInfo.level / 36);
  const currentPalette = TIER_PALETTES[levelInfo.rank.id];

  const handleRewardClick = (reward: NextLevelRewardItem) => {
    if (!reward.route) return;
    if (reward.route === 'quest-detail' && reward.questId) {
      navigate('quest-detail', { questId: reward.questId });
    } else {
      navigate(reward.route);
    }
  };

  return (
    <div
      className={`max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6 transition-opacity duration-200 ${
        isSwitchingProfile ? 'opacity-50' : 'opacity-100'
      }`}
    >
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GamificationIconContainer size="lg" tone="gold">
            <AssetIcon name="crown" size="lg" glow="gold" />
          </GamificationIconContainer>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
                Level &amp; Ranks
              </h1>
              <span className="text-xs text-[#9CA3AF]">
                {profile.displayName.split(' ')[0]} · Demo Profile
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
              Your journey from learner to career expert.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Switch demo profile"
            className="inline-flex items-center p-1 rounded-xl border border-[#8B5CF6]/25 bg-[#0B0F1E]"
          >
            <button
              type="button"
              onClick={() => {
                switchPersona('experienced');
                setInspectedTierId('starter');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                profile.personaId === 'experienced'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Experienced
            </button>
            <button
              type="button"
              onClick={() => {
                switchPersona('fresh');
                setInspectedTierId('starter');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                profile.personaId === 'fresh'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Fresh Start
            </button>
          </div>

          <button
            type="button"
            onClick={previewLevelUp}
            className="sq-glass-btn min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold text-[#DDD6FE] hover:text-white inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#B6F36A]" aria-hidden="true" />
            <span>Preview Level-Up</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Hero Emblem + XP Progress | Right Your Journey */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT 8 COLS: Centerpiece Rank Emblem + XP Progress */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-5">
          {/* Hero Pedestal Stage backed by Mountain Valley & SkillQuest Flag Backdrop */}
          <div className="sq-card-gold rounded-3xl p-6 sm:p-8 relative overflow-hidden flex-1 flex flex-col justify-center">
            <SectionBackdrop section="levels-ranks" variant="banner" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 65% 58% at 32% 58%, ${currentPalette.rimMid}34 0%, transparent 72%)`,
              }}
            />
            <MountainBackdrop className="h-32 sm:h-40" opacity={0.38} />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-6 sm:gap-8">
              {/* Massive 3D Level Emblem elevated on actual 3D Pedestal */}
              <div className="flex flex-col items-center justify-center flex-1">
                <PlatformStage
                  size="lg"
                  glow={levelInfo.rank.id === 'expert' || levelInfo.rank.id === 'master' ? 'gold' : 'purple'}
                  className="!w-52 !h-56 sm:!w-60 sm:!h-64"
                >
                  <LevelEmblem
                    level={levelInfo.level}
                    size="hero"
                    showLabel
                    className="!w-40 !h-40 sm:!w-48 sm:!h-48"
                  />
                </PlatformStage>
              </div>

              {/* Current Rank Details */}
              <div className="flex-1 text-center md:text-left space-y-3 max-w-sm">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
                  Current Rank
                </p>
                <div className="flex items-center justify-center md:justify-start gap-3">
                  <RankTierEmblem tierId={levelInfo.rank.id} size="sm" />
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F3F4F6] leading-none">
                      {levelInfo.rank.label}
                    </h2>
                    <p className="font-mono-num text-xs text-[#B6F36A] mt-1">
                      {levelInfo.rank.rangeLabel} · {levelInfo.rank.subtitle}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[#D1D5DB] leading-relaxed">
                  {levelInfo.rank.description}
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs text-[#9CA3AF]">
                  <KitStatChip icon="verified-shield" label={levelInfo.rank.profileFrame} tone="purple" />
                  <KitStatChip
                    icon="sq-emblem-3d"
                    label={`${profile.xp.toLocaleString()} Total XP`}
                    tone="lime"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Animated XP Progress Bar Card */}
          <div className="sq-card rounded-2xl p-5 sm:p-6 space-y-3.5 border-[#8B5CF6]/40">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#F3F4F6]">
                XP Progress to Level {levelInfo.level + 1}
              </h2>
              <span className="font-mono-num text-xs sm:text-sm font-bold text-[#F3F4F6] tabular-nums">
                {levelInfo.xpIntoLevel.toLocaleString()} / {XP_PER_LEVEL.toLocaleString()} XP
              </span>
            </div>

            <div className="relative pt-1 pb-2">
              <div className="relative w-full h-4 sm:h-5 rounded-full bg-[#090D1B] border border-[#8B5CF6]/35 p-[2px] overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full relative overflow-hidden transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.max(4, levelInfo.progressPercent)}%`,
                    background:
                      'linear-gradient(90deg, #7C3AED 0%, #9333EA 45%, #A855F7 65%, #B6F36A 100%)',
                    boxShadow: '0 0 18px rgba(182, 243, 106, 0.45)',
                  }}
                >
                  {/* Diagonal stripe sheen */}
                  <div
                    className="absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 8px, transparent 8px, transparent 16px)',
                    }}
                  />
                  <div className="sq-xp-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                </div>
              </div>

              {/* Percentage indicator */}
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="text-[#9CA3AF]">
                  {levelInfo.xpNeededForNext.toLocaleString()} XP remaining to reach Level{' '}
                  {levelInfo.level + 1}
                </span>
                <span className="font-mono-num text-xs font-bold text-[#B6F36A] bg-[#0B1022] border border-[#B6F36A]/45 px-2.5 py-0.5 rounded-full tabular-nums">
                  {levelInfo.progressPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 4 COLS: Your Journey Visual Map */}
        <aside className="lg:col-span-4 sq-card rounded-3xl p-5 flex flex-col justify-between space-y-4 border-[#8B5CF6]/35">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F3F4F6]">Your Journey</h2>
              <span className="font-mono-num text-xs text-[#B6F36A]">
                Lv. {levelInfo.level}
              </span>
            </div>

            <JourneyMountainVisual progressRatio={journeyProgressRatio} />
          </div>

          <div className="relative space-y-2 pt-1">
            {/* Vertical connector line */}
            <div
              className="pointer-events-none absolute left-[15px] top-4 bottom-4 w-px bg-gradient-to-b from-[#B6F36A]/50 via-[#8B5CF6]/45 to-white/10"
              aria-hidden="true"
            />

            {journeyMilestones.map(({ tier, displayLevel, status }) => {
              const isCurrent = status === 'current';
              const isCompleted = status === 'completed';
              const isSelected = inspectedTierId === tier.id;

              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setInspectedTierId(tier.id)}
                  className={`relative z-10 w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-left transition-all border ${
                    isCurrent
                      ? 'bg-[#8B5CF6]/20 border-[#A855F7]/70 shadow-[0_0_20px_-6px_rgba(139,92,246,0.65)]'
                      : isSelected
                      ? 'bg-[#171E38] border-[#8B5CF6]/45'
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  {/* Node indicator */}
                  {isCompleted ? (
                    <span className="w-6 h-6 rounded-full bg-[#B6F36A] text-[#0B0F1E] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(182,243,106,0.6)]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : isCurrent ? (
                    <span className="w-6 h-6 rounded-full bg-[#1C1438] border-2 border-[#FBBF24] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(251,191,36,0.55)]">
                      <Sparkles className="w-3 h-3 text-[#FDE68A]" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#161C32] border border-white/15 text-[#9CA3AF] flex items-center justify-center shrink-0">
                      <Lock className="w-3 h-3" />
                    </span>
                  )}

                  <RankTierEmblem tierId={tier.id} size="xs" />

                  <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs text-[#9CA3AF] shrink-0">
                      Lv. {displayLevel}
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-bold truncate ${
                        isCurrent
                          ? 'text-[#F3F4F6]'
                          : isCompleted
                          ? 'text-[#D1D5DB]'
                          : 'text-[#9CA3AF]'
                      }`}
                    >
                      {tier.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Rank Tiers Grid (5 Tiers) */}
      <section className="sq-card rounded-3xl p-5 sm:p-6 space-y-5 border-[#8B5CF6]/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6]">
              Rank Tiers
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Tap any tier to inspect its profile frame and progression perks.
            </p>
          </div>
          <span className="font-mono-num text-xs text-[#9CA3AF]">
            {RANK_TIER_DEFINITIONS.length} Tiers · 50+ Levels
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {RANK_TIER_DEFINITIONS.map((tier) => {
            const isCurrent = levelInfo.rank.id === tier.id;
            const isUnlocked = levelInfo.level >= tier.minLevel;
            const isInspected = inspectedTierId === tier.id;
            const palette = TIER_PALETTES[tier.id];

            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setInspectedTierId(tier.id)}
                className={`group relative rounded-2xl p-5 text-center flex flex-col items-center justify-between border transition-all duration-200 overflow-hidden ${
                  isCurrent
                    ? 'bg-gradient-to-b from-[#3B177A]/60 via-[#1B1740]/90 to-[#11152A] border-[#A855F7] shadow-[0_0_32px_-8px_rgba(139,92,246,0.85)]'
                    : isInspected
                    ? `bg-[#161D35] ${palette.cardBorder}`
                    : isUnlocked
                    ? 'bg-[#12182D]/90 border-white/15 hover:border-[#8B5CF6]/55'
                    : 'bg-[#0E1324]/85 border-white/10 hover:border-[#8B5CF6]/40 opacity-85'
                }`}
              >
                {isCurrent && (
                  <div
                    className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 w-36 h-24 rounded-full blur-2xl opacity-55"
                    style={{ background: palette.rimMid }}
                    aria-hidden="true"
                  />
                )}

                <div className="relative z-10 w-full flex flex-col items-center">
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    <RankTierEmblem tierId={tier.id} size="md" />
                  </div>

                  <h3 className="font-display text-base font-bold text-[#F3F4F6] mt-3">
                    {tier.label}
                  </h3>

                  <span
                    className={`mt-1.5 font-mono-num text-[11px] font-semibold px-3 py-0.5 rounded-full border ${
                      isCurrent ? palette.badgeClass : 'bg-white/5 border-white/10 text-[#D1D5DB]'
                    }`}
                  >
                    {tier.rangeLabel}
                  </span>

                  <p className="text-xs text-[#9CA3AF] mt-3 leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-white/10 w-full flex items-center justify-center text-[11px] font-semibold">
                  {isCurrent ? (
                    <span className="text-[#B6F36A] inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>Current Rank</span>
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[#C4B5FD] inline-flex items-center gap-1">
                      <Check className="w-3 h-3 text-[#B6F36A]" aria-hidden="true" />
                      <span>Unlocked</span>
                    </span>
                  ) : (
                    <span className="text-[#9CA3AF] inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Unlocks Lv. {tier.minLevel}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Selected Tier Perks Bar */}
        <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#0C1122]/85 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <RankTierEmblem tierId={activeTierDef.id} size="sm" />
            <div>
              <p className="text-xs font-semibold text-[#C4B5FD]">
                {activeTierDef.label} Tier Perks ({activeTierDef.rangeLabel})
              </p>
              <p className="text-sm font-bold text-[#F3F4F6] mt-0.5">
                Profile Frame: {activeTierDef.profileFrame}
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
            {activeTierDef.perks.map((perk) => (
              <li
                key={perk}
                className="rounded-xl border border-white/10 bg-[#141B32]/85 px-3 py-2 text-xs text-[#D1D5DB] flex items-start gap-2"
              >
                <Check className="w-3.5 h-3.5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bottom Split: Next Level Rewards & Level Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Next Level Rewards */}
        <div className="lg:col-span-7 sq-card-gold rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <PlatformStage asset="trophy-laurel" size="sm" glow="gold" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
                Next Level Rewards
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Reach Level {levelInfo.level + 1} to unlock:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {nextLevelRewards.map((reward) => {
              const asset: AssetIconName =
                reward.kind === 'xp'
                  ? 'sq-emblem-3d'
                  : reward.kind === 'badge'
                  ? 'badge-ribbon'
                  : reward.kind === 'frame'
                  ? 'verified-shield'
                  : 'target-growth';

              const glow: 'purple' | 'lime' | 'gold' =
                reward.kind === 'badge'
                  ? 'gold'
                  : reward.kind === 'quest'
                  ? 'lime'
                  : 'purple';

              const clickable = Boolean(reward.route);

              if (clickable) {
                return (
                  <button
                    key={reward.id}
                    type="button"
                    onClick={() => handleRewardClick(reward)}
                    className="rounded-xl border border-[#FBBF24]/25 bg-[#0D1326]/90 hover:border-[#FBBF24]/60 p-3.5 text-center flex flex-col items-center justify-between gap-2 transition-all hover:-translate-y-0.5"
                  >
                    <GamificationIconContainer size="sm" tone={glow === 'lime' ? 'lime' : glow === 'gold' ? 'gold' : 'purple'}>
                      <AssetIcon name={asset} size="sm" glow={glow} />
                    </GamificationIconContainer>
                    <div className="w-full min-w-0">
                      <p className="text-xs font-bold text-[#F3F4F6] truncate">{reward.title}</p>
                      <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
                        {reward.subtitle}
                      </p>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={reward.id}
                  className="rounded-xl border border-[#FBBF24]/25 bg-[#0D1326]/90 p-3.5 text-center flex flex-col items-center justify-between gap-2"
                >
                  <GamificationIconContainer size="sm" tone="gold">
                    <AssetIcon name={asset} size="sm" glow="gold" />
                  </GamificationIconContainer>
                  <div className="w-full min-w-0">
                    <p className="font-mono-num text-xs font-bold text-[#B6F36A] truncate">
                      {reward.title}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
                      {reward.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Level Stats */}
        <div className="lg:col-span-5 sq-card-cyan rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2">
              <AssetIcon name="growth-chart" size="sm" glow="lime" />
              <span>Level Stats</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('quests')}
              className="text-xs font-semibold text-[#C4B5FD] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
            >
              <span>Earn XP</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#0D1326]/85 p-3.5 flex flex-col items-start gap-2">
              <AssetIcon name="mountain-flag" size="sm" glow="lime" />
              <div>
                <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#F3F4F6] tabular-nums">
                  {levelsCompleted}
                </p>
                <p className="text-[11px] text-[#9CA3AF] leading-tight mt-0.5">
                  Levels Completed
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D1326]/85 p-3.5 flex flex-col items-start gap-2">
              <AssetIcon name="trophy-laurel" size="sm" glow="gold" />
              <div>
                <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#F3F4F6] tabular-nums">
                  {profile.completedQuestIds.length}
                </p>
                <p className="text-[11px] text-[#9CA3AF] leading-tight mt-0.5">
                  Quests Done
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D1326]/85 p-3.5 flex flex-col items-start gap-2">
              <AssetIcon name="sq-emblem-3d" size="sm" glow="purple" />
              <div>
                <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#B6F36A] tabular-nums">
                  {profile.xp.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#9CA3AF] leading-tight mt-0.5">
                  Total XP
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
            <div className="flex items-center gap-2">
              <KitStatChip icon="badge-ribbon" label={`${profile.unlockedAchievementIds.length} badges`} tone="purple" />
              <KitStatChip icon="streak-flame" label={`${profile.streakDays}d streak`} tone="lime" />
            </div>
            <span>Local demo state</span>
          </div>
        </div>
      </div>
    </div>
  );
}
