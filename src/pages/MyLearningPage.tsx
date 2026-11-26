import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitCategoryBadge,
  KitCircularProgress,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { useSkillQuest } from '../context/SkillQuestContext';
import { LEARNING_PATHS, QUESTS } from '../data/catalog';

export function MyLearningPage() {
  const { profile, navigate } = useSkillQuest();
  const enrolledPaths = LEARNING_PATHS.filter((p) => profile.enrolledPathIds.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <GamificationIconContainer size="md" tone="purple">
            <AssetIcon name="learn-books" size="md" glow="purple" />
          </GamificationIconContainer>
          <div>
            <p className="text-xs font-semibold text-[#B6F36A] mb-1">Personal Curriculum</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#F3F4F6]">
              My Learning Paths
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Follow your enrolled roadmaps step by step and complete every quest to unlock verified
              portfolio proof.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('explore')}
          className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-full text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
          <span>Add More Paths</span>
        </button>
      </div>

      {enrolledPaths.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Your learning roadmap is empty"
          description="Take the Skill Assessment for a tailored recommendation, or enroll directly in any career path from Explore Skills."
          actionLabel="Start Skill Assessment"
          onAction={() => navigate('assessment')}
          secondaryLabel="Browse Skill Catalog"
          onSecondaryAction={() => navigate('explore')}
        />
      ) : (
        <div className="space-y-6">
          {enrolledPaths.map((path) => {
            const assetName = getCategoryAssetName(path.categoryId);
            const pathQuests = path.questIds
              .map((qid) => QUESTS.find((q) => q.id === qid))
              .filter((q): q is NonNullable<typeof q> => Boolean(q));
            const completedCount = pathQuests.filter((q) =>
              profile.completedQuestIds.includes(q.id)
            ).length;
            const pct = Math.round((completedCount / Math.max(1, pathQuests.length)) * 100);

            return (
              <section key={path.id} className="sq-kit-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
                  <div className="flex items-start gap-4">
                    <GamificationIconContainer size="lg" tone={pct >= 100 ? 'lime' : 'purple'}>
                      <AssetIcon name={assetName} size="lg" glow={pct >= 100 ? 'lime' : 'purple'} />
                    </GamificationIconContainer>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <KitCategoryBadge categoryId={path.categoryId} />
                        <KitDifficultyBadge difficulty={path.difficulty} />
                        <KitStatChip icon="clock" label={`${path.estimatedHours} hrs total`} />
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
                        {path.title}
                      </h2>
                      <p className="text-sm text-[#D1D5DB] mt-1">{path.description}</p>
                    </div>
                  </div>

                  <div className="md:w-72 shrink-0 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <XpProgressTrack
                        variant="compact"
                        percent={pct}
                        currentValueLabel="Path Completion"
                        targetValueLabel={`${completedCount}/${pathQuests.length} quests`}
                      />
                    </div>
                    <KitCircularProgress percent={pct} size={46} strokeWidth={4.5} />
                  </div>
                </div>

                {/* Ordered Quest Steps */}
                <div className="space-y-3">
                  {pathQuests.map((quest, idx) => {
                    const isDone = profile.completedQuestIds.includes(quest.id);
                    const checkedCount = (profile.questChecklist[quest.id] ?? []).length;
                    const inProgress = !isDone && checkedCount > 0;
                    const statusText = isDone
                      ? 'Completed'
                      : inProgress
                      ? `In Progress (${checkedCount}/${quest.requirements.length} tasks)`
                      : 'Not Started';

                    return (
                      <button
                        key={quest.id}
                        type="button"
                        onClick={() => navigate('quest-detail', { questId: quest.id })}
                        className="w-full text-left rounded-xl border border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          {isDone ? (
                            <CheckCircle2
                              className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                inProgress ? 'text-[#8B5CF6]' : 'text-[#9CA3AF]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs text-[#9CA3AF] tabular-nums">
                              Step 0{idx + 1} · {quest.estimatedMinutes} min ·{' '}
                              <span className="text-[#B6F36A] font-mono-num">
                                +{quest.xpReward} XP
                              </span>
                            </p>
                            <h3 className="font-display text-base font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors">
                              {quest.title}
                            </h3>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                          <span
                            className={`text-xs font-semibold ${
                              isDone
                                ? 'text-[#B6F36A]'
                                : inProgress
                                ? 'text-[#A78BFA]'
                                : 'text-[#9CA3AF]'
                            }`}
                          >
                            {statusText}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F3F4F6]"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
