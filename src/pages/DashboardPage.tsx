import React from 'react';
import { ArrowRight, Compass, GraduationCap } from 'lucide-react';
import { AchievementBadge } from '../components/gamification/AchievementBadge';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { LevelRankCard } from '../components/gamification/LevelEmblem';
import { DailyQuestSpotlightCard } from '../components/gamification/QuestCard';
import { SkillMapSection } from '../components/gamification/SkillMapSection';
import { StreakRewardsCard } from '../components/gamification/StreakRewardsCard';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitCircularProgress,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import {
  ACHIEVEMENTS,
  LEARNING_PATHS,
  QUESTS,
  SKILL_CATEGORIES,
} from '../data/catalog';

export function DashboardPage() {
  const {
    profile,
    levelInfo,
    navigate,
    switchPersona,
    toggleWeeklyDay,
    hasClaimedDailyToday,
    claimDailyReward,
    isSwitchingProfile,
  } = useSkillQuest();

  const enrolledPaths = LEARNING_PATHS.filter((p) => profile.enrolledPathIds.includes(p.id));
  const dailyQuest =
    QUESTS.find((q) => q.isDailyQuest && !profile.completedQuestIds.includes(q.id)) ??
    QUESTS.find((q) => q.isDailyQuest) ??
    QUESTS[0];

  const isDailyCompleted = profile.completedQuestIds.includes(dailyQuest.id);
  const dailyCheckedCount = (profile.questChecklist[dailyQuest.id] ?? []).length;

  const weeklyGoalPct = Math.min(
    100,
    Math.round((profile.weeklyEarnedXp / Math.max(1, profile.weeklyGoalXp)) * 100)
  );
  const completedDaysCount = profile.weeklyDays.filter((d) => d.completed).length;

  const recentAchievements = ACHIEVEMENTS.filter((a) =>
    profile.unlockedAchievementIds.includes(a.id)
  ).slice(0, 3);

  const activeQuestsCount = QUESTS.filter(
    (q) => !profile.completedQuestIds.includes(q.id)
  ).length;

  return (
    <div
      className={`max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6 transition-opacity duration-200 ${
        isSwitchingProfile ? 'opacity-50' : 'opacity-100'
      }`}
    >
      {/* Immersive Home Hero Banner with Standing Traveler Landscape */}
      <section className="relative rounded-3xl overflow-hidden border border-white/12 bg-[#080D1F] p-5 sm:p-7 md:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
        <SectionBackdrop section="home" variant="banner" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="sq-emblem-3d" size="md" glow="purple" />
              </GamificationIconContainer>
              <div>
                <p className="text-xs font-semibold text-[#38BDF8] mb-1">
                  SkillQuest Workspace · {levelInfo.rank.label}
                </p>
                <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
                  Welcome back, {profile.displayName.split(' ')[0]}!
                </h1>
                <p className="text-sm text-[#D1D5DB] mt-1 leading-relaxed">
                  {profile.personaId === 'fresh'
                    ? 'Start your skill assessment or pick a starter quest to earn your first XP.'
                    : "Keep going! You're one quest closer to your next rank milestone."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="group"
                aria-label="Switch demo profile"
                className="inline-flex items-center p-1 rounded-xl sq-tab-group"
              >
                <button
                  type="button"
                  onClick={() => switchPersona('experienced')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    profile.personaId === 'fresh'
                      ? 'sq-btn-primary text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  Fresh Start (Lv.1)
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('assessment')}
                className="sq-glass-btn min-h-[42px] px-4 py-2 rounded-xl text-xs md:text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-4 h-4 text-[#B6F36A]" strokeWidth={1.85} aria-hidden="true" />
                <span>{profile.assessmentResult ? 'Recalibrate Path' : 'Skill Assessment'}</span>
              </button>
            </div>
          </div>

          {/* Scannable KPI Strip & Direct Next-Action Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-white/12 items-stretch">
            <div className="rounded-xl bg-[#070B18]/78 border border-[#F59E0B]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">Daily Streak</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#FDE68A] tabular-nums">
                  {profile.streakDays} Days
                </p>
              </div>
              <AssetIcon name="streak-flame" size="sm" glow="gold" />
            </div>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#38BDF8]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">Active Quests</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#BAE6FD] tabular-nums">
                  {activeQuestsCount} Open
                </p>
              </div>
              <AssetIcon name="target" size="sm" glow="cyan" />
            </div>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#B6F36A]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">Total XP</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#B6F36A] tabular-nums">
                  {profile.xp.toLocaleString()}
                </p>
              </div>
              <AssetIcon name="sq-emblem-3d" size="sm" glow="lime" />
            </div>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#8B5CF6]/30 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">Current Level</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#F3F4F6] tabular-nums">
                  Lv.{levelInfo.level} · {levelInfo.rank.label}
                </p>
              </div>
              <AssetIcon name="crown" size="sm" glow="gold" />
            </div>

            <button
              type="button"
              onClick={() => navigate('quest-detail', { questId: dailyQuest.id })}
              className="col-span-2 lg:col-span-1 sq-btn-lime rounded-xl px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Continue Learning</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Top Row: Premium Level Rank Emblem & Advanced XP Track + Streak & Daily Rewards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 flex flex-col [&>div]:flex-1">
          <LevelRankCard
            xp={profile.xp}
            level={levelInfo.level}
            xpIntoLevel={levelInfo.xpIntoLevel}
            xpNeededForNext={levelInfo.xpNeededForNext}
            progressPercent={levelInfo.progressPercent}
            onActionClick={() => navigate('levels')}
            actionLabel="View Rank Tiers"
          />
        </div>

        <div className="xl:col-span-5 flex flex-col [&>div]:flex-1">
          <StreakRewardsCard
            streakDays={profile.streakDays}
            weeklyDays={profile.weeklyDays}
            hasClaimedToday={hasClaimedDailyToday}
            onClaimDaily={claimDailyReward}
            onToggleDay={toggleWeeklyDay}
          />
        </div>
      </div>

      {/* Daily Quest Spotlight */}
      <DailyQuestSpotlightCard
        quest={dailyQuest}
        completed={isDailyCompleted}
        checkedCount={dailyCheckedCount}
        onStart={(questId) => navigate('quest-detail', { questId })}
      />

      {/* Interactive My Skill Map Section */}
      <SkillMapSection />

      {/* Weekly XP Goal & My Learning Path */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 sq-card-cyan rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="growth-chart" size="md" glow="cyan" />
              </GamificationIconContainer>
              <div>
                <p className="text-xs text-[#9CA3AF]">Weekly XP Target</p>
                <p className="font-display text-xl font-bold text-[#F3F4F6] tabular-nums">
                  {profile.weeklyEarnedXp.toLocaleString()} / {profile.weeklyGoalXp.toLocaleString()} XP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <KitStatChip icon="calendar" label={`${completedDaysCount}/7 days`} tone="lime" />
              <KitCircularProgress percent={weeklyGoalPct} size={42} strokeWidth={4} />
            </div>
          </div>

          <XpProgressTrack
            variant="xp"
            percent={weeklyGoalPct}
            currentValueLabel={`${profile.weeklyEarnedXp.toLocaleString()} XP`}
            targetValueLabel={`${profile.weeklyGoalXp.toLocaleString()} XP goal`}
            helperLabel={
              weeklyGoalPct >= 100
                ? 'Weekly XP target achieved! Keep shipping quests to climb faster.'
                : `${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP remaining for this week's target`
            }
          />

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>{profile.completedQuestIds.length} total quests shipped</span>
            <button
              type="button"
              onClick={() => navigate('quests')}
              className="font-semibold text-[#C4B5FD] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
            >
              <span>Browse Quests</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 sq-kit-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="learn-books" size="sm" glow="purple" />
              <span>My Learning Path</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('my-learning')}
              className="text-xs font-semibold text-[#C4B5FD] hover:text-[#B6F36A] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {enrolledPaths.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No active learning path yet"
              description="Take the quick calibration assessment or browse Explore Skills to activate your first path."
              actionLabel="Take Assessment"
              onAction={() => navigate('assessment')}
              secondaryLabel="Explore Skills"
              onSecondaryAction={() => navigate('explore')}
            />
          ) : (
            <div className="space-y-3">
              {enrolledPaths.map((path) => {
                const cat = SKILL_CATEGORIES.find((c) => c.id === path.categoryId);
                const assetName = getCategoryAssetName(path.categoryId);
                const doneCount = path.questIds.filter((qid) =>
                  profile.completedQuestIds.includes(qid)
                ).length;
                const pct = Math.round((doneCount / Math.max(1, path.questIds.length)) * 100);
                const nextQuestId =
                  path.questIds.find((qid) => !profile.completedQuestIds.includes(qid)) ??
                  path.questIds[0];

                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => navigate('quest-detail', { questId: nextQuestId })}
                    className="w-full text-left rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222]/85 hover:border-[#C4B5FD]/60 p-4 flex items-center gap-4 transition-all group"
                  >
                    <GamificationIconContainer size="md" tone={pct >= 100 ? 'lime' : 'purple'}>
                      <AssetIcon name={assetName} size="md" glow={pct >= 100 ? 'lime' : 'purple'} />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm md:text-base font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors truncate">
                            {path.title}
                          </h3>
                          <p className="text-xs text-[#9CA3AF] tabular-nums">
                            {cat?.shortName} · {doneCount} / {path.questIds.length} Modules
                          </p>
                        </div>
                        <KitCircularProgress percent={pct} size={38} strokeWidth={3.5} />
                      </div>
                      <XpProgressTrack variant="compact" percent={pct} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Skills Being Developed + Recent Collectible Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 sq-card-cyan rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="project-layers" size="sm" glow="cyan" />
              <span>Skills Being Developed</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="text-xs font-medium text-[#38BDF8] hover:text-[#B6F36A] transition-colors"
            >
              Browse Skills
            </button>
          </div>

          {profile.skillsProgress.length === 0 ? (
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              Complete your first quest to unlock live skill proficiency tracking across career
              domains.
            </p>
          ) : (
            <div className="space-y-4">
              {profile.skillsProgress.map((skill) => {
                const assetName = getCategoryAssetName(skill.categoryId);
                return (
                  <div key={skill.skillName} className="flex items-center gap-3">
                    <GamificationIconContainer size="sm" tone="purple">
                      <AssetIcon name={assetName} size="sm" glow="cyan" />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0">
                      <XpProgressTrack
                        variant="compact"
                        percent={skill.proficiency}
                        currentValueLabel={skill.skillName}
                        targetValueLabel={`${skill.proficiency}% · ${skill.questsCompleted} quest${
                          skill.questsCompleted === 1 ? '' : 's'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 sq-card-gold rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="trophy-laurel" size="sm" glow="gold" />
              <span>Recent Achievements</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="text-xs font-medium text-[#C4B5FD] hover:text-[#F3F4F6] transition-colors"
            >
              View All ({profile.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {recentAchievements.length === 0 ? (
            <div className="flex items-start gap-3.5 text-sm text-[#9CA3AF]">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="badge-ribbon" size="md" glow="purple" />
              </GamificationIconContainer>
              <p className="leading-relaxed">
                No milestones unlocked yet. Complete the skill calibration or ship your first quest
                deliverable to earn your initial collectible badge.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAchievements.map((ach) => (
                <AchievementBadge key={ach.id} achievement={ach} unlocked={true} compact />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
