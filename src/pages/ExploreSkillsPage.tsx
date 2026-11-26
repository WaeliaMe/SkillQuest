import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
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
import { LEARNING_PATHS, QUESTS, SKILL_CATEGORIES } from '../data/catalog';
import { DifficultyLevel } from '../types/skillquest';

export function ExploreSkillsPage() {
  const {
    exploreCategoryFilter,
    setExploreCategoryFilter,
    profile,
    enrollInPath,
    navigate,
  } = useSkillQuest();

  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'All'>('All');

  const filteredPaths = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEARNING_PATHS.filter((path) => {
      if (exploreCategoryFilter !== 'all' && path.categoryId !== exploreCategoryFilter) {
        return false;
      }
      if (difficultyFilter !== 'All' && path.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        path.title.toLowerCase().includes(q) ||
        path.description.toLowerCase().includes(q) ||
        path.skillsFocused.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, exploreCategoryFilter, searchQuery]);

  const filteredQuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return QUESTS.filter((quest) => {
      if (exploreCategoryFilter !== 'all' && quest.categoryId !== exploreCategoryFilter) {
        return false;
      }
      if (difficultyFilter !== 'All' && quest.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        quest.title.toLowerCase().includes(q) ||
        quest.summary.toLowerCase().includes(q)
      );
    });
  }, [difficultyFilter, exploreCategoryFilter, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#F3F4F6]">
            Explore Skills
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1">
            Choose a career skill and start your quest.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('my-learning')}
          className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-full text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <AssetIcon name="learn-books" size="xs" glow="none" />
          <span>My Learning ({profile.enrolledPathIds.length})</span>
        </button>
      </div>

      {/* 5 Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SKILL_CATEGORIES.map((cat, idx) => {
          const assetName = getCategoryAssetName(cat.id);
          const active = exploreCategoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setExploreCategoryFilter(active ? 'all' : cat.id)}
              className={`sq-kit-card-interactive text-left rounded-2xl p-5 flex items-center justify-between gap-4 group ${
                active ? 'border-[#B6F36A]/70 ring-1 ring-[#B6F36A]/45' : ''
              } ${idx === 4 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <GamificationIconContainer
                  size="lg"
                  tone={active ? 'lime' : 'purple'}
                  className="group-hover:scale-105 transition-transform"
                >
                  <AssetIcon name={assetName} size="lg" glow={active ? 'lime' : 'purple'} />
                </GamificationIconContainer>
                <div className="min-w-0">
                  <h2 className="font-display text-sm md:text-base font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors leading-snug">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                    {cat.skillCount} skills · {cat.questCount} quests
                  </p>
                </div>
              </div>
              <ArrowRight
                className={`w-4 h-4 shrink-0 transition-transform ${
                  active
                    ? 'text-[#B6F36A] translate-x-0.5'
                    : 'text-[#C4B5FD] group-hover:translate-x-0.5'
                }`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills, learning paths, or quests..."
            aria-label="Search skills and paths"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#8B5CF6]/25 bg-[#151C32]/90 text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by difficulty"
          className="inline-flex items-center p-1 rounded-xl border border-[#8B5CF6]/25 bg-[#0B0F1E] self-start overflow-x-auto max-w-full"
        >
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                difficultyFilter === diff
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Learning Paths Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F3F4F6]">Learning Paths</h2>
          <span className="font-mono-num text-xs text-[#9CA3AF] tabular-nums">
            {filteredPaths.length} available
          </span>
        </div>

        {filteredPaths.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No learning paths match these filters"
            description="Try clearing your keyword search or switching back to all difficulty levels."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearchQuery('');
              setDifficultyFilter('All');
              setExploreCategoryFilter('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPaths.map((path) => {
              const assetName = getCategoryAssetName(path.categoryId);
              const isEnrolled = profile.enrolledPathIds.includes(path.id);
              const doneCount = path.questIds.filter((qid) =>
                profile.completedQuestIds.includes(qid)
              ).length;
              const pct = Math.round((doneCount / Math.max(1, path.questIds.length)) * 100);

              return (
                <div
                  key={path.id}
                  className="sq-kit-card-interactive rounded-2xl p-6 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <GamificationIconContainer
                        size="md"
                        tone={isEnrolled ? 'lime' : 'purple'}
                        className="group-hover:scale-105 transition-transform"
                      >
                        <AssetIcon name={assetName} size="md" glow={isEnrolled ? 'lime' : 'purple'} />
                      </GamificationIconContainer>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <KitDifficultyBadge difficulty={path.difficulty} />
                        <KitStatChip icon="clock" label={`${path.estimatedHours} hrs`} />
                      </div>
                    </div>

                    <div className="mb-2">
                      <KitCategoryBadge categoryId={path.categoryId} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F3F4F6] mb-2">
                      {path.title}
                    </h3>
                    <p className="text-sm text-[#D1D5DB] leading-relaxed mb-4">
                      {path.description}
                    </p>
                    <p className="text-xs text-[#9CA3AF] mb-4">
                      Focus: {path.skillsFocused.join(' · ')}
                    </p>

                    {isEnrolled && (
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <XpProgressTrack
                            variant="compact"
                            percent={pct}
                            currentValueLabel="Track Progress"
                            targetValueLabel={`${doneCount}/${path.questIds.length} quests`}
                          />
                        </div>
                        <KitCircularProgress percent={pct} size={40} strokeWidth={4} />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => enrollInPath(path.id)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                        isEnrolled
                          ? 'border border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]'
                          : 'sq-btn-primary text-white'
                      }`}
                    >
                      {isEnrolled ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Enrolled</span>
                        </>
                      ) : (
                        <span>Enroll in Path</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('quest-detail', { questId: path.questIds[0] })}
                      className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium text-[#F3F4F6] hover:text-[#B6F36A] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      <span>First Quest</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Matching Quests Section */}
      <section className="space-y-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F3F4F6]">Practical Quests</h2>
          <span className="font-mono-num text-xs text-[#9CA3AF] tabular-nums">
            {filteredQuests.length} quests
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuests.map((quest) => {
            const completed = profile.completedQuestIds.includes(quest.id);
            const checkedCount = (profile.questChecklist[quest.id] ?? []).length;
            return (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={completed}
                checkedCount={checkedCount}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
