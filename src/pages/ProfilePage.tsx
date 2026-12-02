import React from 'react';
import {
  CheckCircle2,
  Copy,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { AchievementBadge } from '../components/gamification/AchievementBadge';
import {
  GamificationIconContainer,
} from '../components/gamification/GamificationIcons';
import { LevelEmblem, LevelRankCard, RankTierEmblem } from '../components/gamification/LevelEmblem';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { SafeImage } from '../components/ui/SafeImage';
import { useSkillQuest } from '../context/SkillQuestContext';
import { ACHIEVEMENTS, getRankTierInfo, QUESTS } from '../data/catalog';

const RANK_TIER_SHOWCASE = [
  { sampleLevel: 1, minLevel: 1 },
  { sampleLevel: 6, minLevel: 6 },
  { sampleLevel: 11, minLevel: 11 },
  { sampleLevel: 21, minLevel: 21 },
  { sampleLevel: 36, minLevel: 36 },
];

export function ProfilePage() {
  const {
    profile,
    levelInfo,
    switchPersona,
    resetCurrentProfile,
    navigate,
    showToast,
  } = useSkillQuest();

  const completedQuests = QUESTS.filter((q) => profile.completedQuestIds.includes(q.id));
  const shareUrl = `https://skillquest.app/u/${profile.handle}`;

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    showToast('Portfolio link copied', shareUrl, 'success');
  };

  const handleCopySummary = () => {
    const summaryText = [
      `${profile.displayName} (@${profile.handle}) — ${profile.headline}`,
      `SkillQuest Level ${levelInfo.level} (${levelInfo.rank.label} Rank) · ${profile.xp} XP · ${completedQuests.length} Quests Completed`,
      `Portfolio Projects: ${profile.portfolioProjects.map((p) => p.title).join('; ') || 'In progress'}`,
      `Profile: ${shareUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(summaryText);
    showToast('Shareable summary copied', 'Ready to paste into applications or messages.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-8">
      {/* Top Profile Header */}
      <div className="sq-card-cyan rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative shrink-0 self-start sm:self-auto">
            {profile.avatarUrl ? (
              <SafeImage
                src={profile.avatarUrl}
                alt={profile.displayName}
                fallbackTitle={profile.displayName}
                className="w-20 h-20 rounded-2xl object-cover border border-[#38BDF8]/40"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#38BDF8]/25 to-[#8B5CF6]/35 border border-[#38BDF8]/40 flex items-center justify-center font-display text-2xl font-bold text-[#F3F4F6]">
                {profile.displayName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
            )}
            <div className="absolute -bottom-2 -right-2">
              <LevelEmblem level={levelInfo.level} size="sm" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF] mb-1">
              <span className="font-mono-num text-[#B6F36A]">@{profile.handle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#FDE68A]">{levelInfo.rank.label} Rank</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums">Level {levelInfo.level}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums">{profile.xp.toLocaleString()} XP</span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#F3F4F6] text-balance">
              {profile.displayName}
            </h1>
            <p className="text-sm font-medium text-[#BAE6FD] mt-0.5">{profile.headline}</p>
            <p className="text-xs text-[#D1D5DB] mt-2 max-w-2xl leading-relaxed">{profile.bio}</p>
          </div>
        </div>

        {/* Demo Controls + Share Actions */}
        <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
          <div
            role="group"
            aria-label="Demo persona switcher"
            className="sq-tab-group"
          >
            <button
              type="button"
              onClick={() => switchPersona('experienced')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                profile.personaId === 'experienced'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Experienced (Lv.4)
            </button>
            <button
              type="button"
              onClick={() => switchPersona('fresh')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                profile.personaId === 'fresh'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              Fresh Start (Lv.1)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="sq-btn-primary min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share Portfolio</span>
            </button>
            <button
              type="button"
              onClick={resetCurrentProfile}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1322] hover:border-[#8B5CF6]/60 text-xs font-medium text-[#9CA3AF] hover:text-[#F3F4F6] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Level Emblem & Advanced XP Progression */}
      <LevelRankCard
        xp={profile.xp}
        level={levelInfo.level}
        xpIntoLevel={levelInfo.xpIntoLevel}
        xpNeededForNext={levelInfo.xpNeededForNext}
        progressPercent={levelInfo.progressPercent}
      />

      {/* Rank Tier Progression + Shareable Professional Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 sq-card-gold rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2">
                <AssetIcon name="crown" size="sm" glow="gold" />
                <span>Rank Tier Ladder</span>
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Advance through five metallic rank tiers as you earn XP.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <KitStatChip
                icon="streak-flame"
                label={`${profile.streakDays}d streak`}
                tone={profile.streakDays > 0 ? 'gold' : 'default'}
              />
              <button
                type="button"
                onClick={() => navigate('levels')}
                className="min-h-[34px] px-3 py-1 rounded-full border border-[#F59E0B]/35 bg-[#080C1B] hover:border-[#F59E0B]/70 text-xs font-semibold text-[#FDE68A] hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
              >
                Rank Roadmap
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {RANK_TIER_SHOWCASE.map((tier) => {
              const info = getRankTierInfo(tier.sampleLevel);
              const isCurrent = levelInfo.rank.id === info.id;
              const isUnlocked = levelInfo.level >= tier.minLevel;
              return (
                <button
                  key={info.id}
                  type="button"
                  onClick={() => navigate('levels')}
                  className={`rounded-xl p-3 border text-center flex flex-col items-center transition-all ${
                    isCurrent
                      ? 'border-[#B6F36A]/65 bg-[#8B5CF6]/15 shadow-[0_0_20px_-6px_rgba(182,243,106,0.4)]'
                      : isUnlocked
                      ? 'border-[#F59E0B]/30 bg-[#080C1B]/90 hover:border-[#F59E0B]/65'
                      : 'border-white/10 bg-[#080C1B]/75 opacity-60 hover:opacity-85'
                  }`}
                >
                  <RankTierEmblem tierId={info.id} size="sm" />
                  <p className="text-xs font-bold text-[#F3F4F6] mt-2">{info.label}</p>
                  <p className="font-mono-num text-[10px] text-[#9CA3AF]">{info.rangeLabel}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shareable Professional Portfolio Card */}
        <div className="lg:col-span-6 sq-card-cyan rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between gap-4 mb-2">
              <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2">
                <AssetIcon name="certificate" size="sm" glow="cyan" />
                <span>Shareable Professional Portfolio</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('portfolio')}
                className="text-xs font-semibold text-[#38BDF8] hover:text-[#B6F36A] transition-colors whitespace-nowrap shrink-0"
              >
                Manage Projects
              </button>
            </div>
            <p className="text-xs text-[#9CA3AF] mb-4">
              Share a public snapshot of your verified deliverables, skills, and quest milestones
              with hiring managers or clients.
            </p>

            <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0D1322] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="font-mono-num text-xs text-[#B6F36A] truncate">{shareUrl}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-white/15 bg-[#161E31] hover:border-[#8B5CF6]/55 text-xs font-medium text-[#F3F4F6] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy URL</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 hover:bg-[#8B5CF6]/30 text-xs font-medium text-[#F3F4F6] transition-colors"
                >
                  Copy Bio Summary
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF] pt-2 border-t border-white/10">
            <KitStatChip
              icon="briefcase"
              label={`${profile.portfolioProjects.length} documented projects`}
              tone="purple"
            />
            <KitStatChip
              icon="verified-shield"
              label={`${completedQuests.length} quests completed`}
              tone="lime"
            />
          </div>
        </div>
      </div>

      {/* Skills + Completed Quests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 sq-kit-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2">
            <AssetIcon name="growth-chart" size="sm" glow="purple" />
            <span>Developed Skills</span>
          </h2>
          {profile.skillsProgress.length === 0 ? (
            <p className="text-sm text-[#9CA3AF]">
              No skill ratings recorded yet. Complete your first quest to build verified skill bars.
            </p>
          ) : (
            <div className="space-y-4">
              {profile.skillsProgress.map((s) => {
                const assetName = getCategoryAssetName(s.categoryId);
                return (
                  <div key={s.skillName} className="flex items-center gap-3">
                    <GamificationIconContainer size="sm" tone="purple">
                      <AssetIcon name={assetName} size="sm" glow="purple" />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0">
                      <XpProgressTrack
                        variant="compact"
                        percent={s.proficiency}
                        currentValueLabel={s.skillName}
                        targetValueLabel={`${s.proficiency}%`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 sq-kit-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2">
            <AssetIcon name="quest-checklist" size="sm" glow="lime" />
            <span>Completed Quests</span>
          </h2>
          {completedQuests.length === 0 ? (
            <p className="text-sm text-[#9CA3AF]">
              No quests completed yet. Visit Quests to pick your first practical challenge.
            </p>
          ) : (
            <div className="space-y-2.5">
              {completedQuests.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => navigate('quest-detail', { questId: q.id })}
                  className="w-full text-left rounded-xl border border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/50 px-4 py-3 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
                    <span className="text-sm font-medium text-[#F3F4F6] truncate">{q.title}</span>
                  </div>
                  <span className="font-mono-num text-xs text-[#B6F36A] shrink-0 tabular-nums">
                    +{q.xpReward} XP
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Collectible Achievement Badges Matrix */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
              Collectible Achievement Badges
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Common (Silver) · Rare (Blue) · Epic (Purple) · Legendary (Gold)
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono-num text-xs text-[#B6F36A] bg-[#B6F36A]/10 border border-[#B6F36A]/35 px-3 py-1 rounded-lg tabular-nums font-semibold">
              {profile.unlockedAchievementIds.length} / {ACHIEVEMENTS.length} unlocked
            </span>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="min-h-[34px] px-3 py-1 rounded-lg border border-[#8B5CF6]/35 bg-[#0D1322] hover:border-[#8B5CF6]/70 text-xs font-semibold text-[#C4B5FD] hover:text-[#F3F4F6] transition-colors"
            >
              View All Badges
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => (
            <AchievementBadge
              key={ach.id}
              achievement={ach}
              unlocked={profile.unlockedAchievementIds.includes(ach.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
