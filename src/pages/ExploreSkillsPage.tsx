import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  Play,
  Search,
  X,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  CategoryTileVisual,
  getCategoryAssetName,
  KitCategoryBadge,
  KitCircularProgress,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import { LEARNING_PATHS, QUESTS, SKILL_CATEGORIES } from '../data/catalog';
import {
  getContinueLessonForSubSkill,
  getSubSkillsByCategory,
  SUB_SKILLS,
} from '../data/taxonomy';
import { DifficultyLevel } from '../types/skillquest';

export function ExploreSkillsPage() {
  const {
    exploreCategoryFilter,
    setExploreCategoryFilter,
    profile,
    enrollInPath,
    navigate,
    openSubSkillLesson,
  } = useSkillQuest();

  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'All'>('All');

  const selectedCategory = useMemo(
    () =>
      exploreCategoryFilter === 'all'
        ? null
        : SKILL_CATEGORIES.find((c) => c.id === exploreCategoryFilter) ?? null,
    [exploreCategoryFilter]
  );

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SKILL_CATEGORIES;
    return SKILL_CATEGORIES.filter((cat) => {
      if (
        cat.name.toLowerCase().includes(q) ||
        cat.shortName.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
      ) {
        return true;
      }
      const catSubs = getSubSkillsByCategory(cat.id);
      return catSubs.some(
        (sub) =>
          sub.name.toLowerCase().includes(q) ||
          sub.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  const visibleSubSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      exploreCategoryFilter !== 'all'
        ? getSubSkillsByCategory(exploreCategoryFilter)
        : q
        ? SUB_SKILLS
        : [];

    return base.filter((sub) => {
      if (difficultyFilter !== 'All' && sub.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        sub.name.toLowerCase().includes(q) ||
        sub.shortDescription.toLowerCase().includes(q) ||
        sub.learningPathTitle.toLowerCase().includes(q) ||
        sub.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, exploreCategoryFilter, searchQuery]);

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
      <section className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/25 bg-[#080D1F] p-5 sm:p-7 shadow-[0_20px_50px_-24px_rgba(56,189,248,0.28)]">
        <SectionBackdrop section="skill-map" variant="banner" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#38BDF8] mb-1">
              {SKILL_CATEGORIES.length} Skill Categories · {SUB_SKILLS.length} Specialized Sub-Skills
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
              Explore Skills
            </h1>
            <p className="text-sm text-[#D1D5DB] mt-1 max-w-2xl">
              Choose any career category to browse specialized sub-skills, structured learning paths,
              and practical quests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('my-learning')}
            className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-full text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <AssetIcon name="learn-books" size="xs" glow="cyan" />
            <span>My Learning ({profile.enrolledPathIds.length})</span>
          </button>
        </div>
      </section>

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
            placeholder="Search 20 categories, 80 sub-skills, learning paths, or quests..."
            aria-label="Search skills and paths"
            className="sq-input w-full min-h-[44px] pl-10 pr-4 rounded-xl text-sm"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by difficulty"
          className="sq-tab-group self-start overflow-x-auto max-w-full"
        >
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {/* 20 Main Skill Categories Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
              Skill Categories
            </h2>
            <span className="font-mono-num text-xs text-[#B6F36A] tabular-nums">
              ({visibleCategories.length} of {SKILL_CATEGORIES.length})
            </span>
          </div>

          {exploreCategoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setExploreCategoryFilter('all')}
              className="min-h-[34px] px-3 py-1 rounded-full border border-[#8B5CF6]/35 bg-[#151C32] hover:border-[#B6F36A]/55 text-xs font-medium text-[#DDD6FE] inline-flex items-center gap-1.5 transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show All 20 Categories</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {visibleCategories.map((cat) => {
            const active = exploreCategoryFilter === cat.id;
            const subCount = getSubSkillsByCategory(cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setExploreCategoryFilter(active ? 'all' : cat.id)}
                className={`sq-kit-card-interactive text-left rounded-2xl p-4 flex items-center justify-between gap-3 group ${
                  active ? 'border-[#B6F36A]/70 ring-1 ring-[#B6F36A]/45' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryTileVisual
                    categoryId={cat.id}
                    size="md"
                    active={active}
                    className="group-hover:scale-105"
                  />
                  <div className="min-w-0">
                    <p className="font-mono-num text-[10px] font-semibold text-[#C4B5FD]">
                      #{String(cat.order).padStart(2, '0')}
                    </p>
                    <h3 className="font-display text-sm font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors leading-snug line-clamp-2">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5 tabular-nums">
                      {subCount} sub-skills · {cat.questCount} quest{cat.questCount === 1 ? '' : 's'}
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
      </section>

      {/* Specialized Sub-Skills Section (shown when a category is opened OR when searching) */}
      {(selectedCategory || searchQuery.trim().length > 0) && (
        <section className="space-y-4 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#B6F36A] mb-1 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {selectedCategory
                    ? `Category #${String(selectedCategory.order).padStart(2, '0')} · ${selectedCategory.outcomeSummary}`
                    : 'Matching Sub-Skills'}
                </span>
              </p>
              <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
                {selectedCategory
                  ? `Specialized Sub-Skills in ${selectedCategory.name}`
                  : 'Matching Specialized Sub-Skills'}
              </h2>
            </div>

            <span className="font-mono-num text-xs text-[#9CA3AF] tabular-nums">
              {visibleSubSkills.length} sub-skill{visibleSubSkills.length === 1 ? '' : 's'}
            </span>
          </div>

          {visibleSubSkills.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              illustration="/assets/illustrations/ill-learner-workspace.webp"
              title="No sub-skills match these filters"
              description="Try adjusting your difficulty filter or search term to browse all sub-skills."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setDifficultyFilter('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleSubSkills.map((sub) => {
                const assetName = getCategoryAssetName(sub.categoryId);
                const progress = getContinueLessonForSubSkill(
                  sub.id,
                  profile.completedLessonIds ?? [],
                  profile.lastLessonBySubSkill ?? {}
                );
                const hasStarted = progress.completedCount > 0;

                return (
                  <div
                    key={sub.id}
                    className="sq-kit-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <GamificationIconContainer
                            size="md"
                            tone={hasStarted ? 'lime' : 'purple'}
                            className="group-hover:scale-105 transition-transform"
                          >
                            <AssetIcon
                              name={assetName}
                              size="md"
                              glow={hasStarted ? 'lime' : 'purple'}
                            />
                          </GamificationIconContainer>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <KitCategoryBadge categoryId={sub.categoryId} />
                              <KitDifficultyBadge difficulty={sub.difficulty} />
                            </div>
                            <h3 className="font-display text-base font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors leading-snug">
                              {sub.name}
                            </h3>
                          </div>
                        </div>

                        <KitStatChip icon="clock" label={`${sub.estimatedHours}h`} />
                      </div>

                      <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
                        {sub.shortDescription}
                      </p>

                      <div className="rounded-xl border border-white/10 bg-[#0B1022]/80 px-3.5 py-2.5">
                        <p className="text-[11px] font-semibold text-[#C4B5FD]">
                          Path: {sub.learningPathTitle}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                          {sub.tags.join(' · ')}
                        </p>
                      </div>

                      <XpProgressTrack
                        variant="compact"
                        percent={progress.progressPercent}
                        currentValueLabel={
                          hasStarted
                            ? `Last: Lesson ${progress.lastCompletedLesson?.order ?? progress.completedCount}`
                            : '3 Modules · 6 Lessons'
                        }
                        targetValueLabel={`${progress.completedCount}/${progress.totalCount} lessons`}
                      />
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openSubSkillLesson(sub.id, progress.nextLesson.id)}
                        className="sq-btn-primary min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {hasStarted && progress.progressPercent < 100
                            ? `Continue (Lesson ${progress.nextLesson.order})`
                            : progress.progressPercent >= 100
                            ? 'Review Learning Path'
                            : 'Start Learning'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openSubSkillLesson(sub.id)}
                        className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <span>View Path</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Learning Paths Grid */}
      <section className="space-y-4 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F3F4F6]">Career Learning Paths</h2>
          <span className="font-mono-num text-xs text-[#9CA3AF] tabular-nums">
            {filteredPaths.length} available
          </span>
        </div>

        {filteredPaths.length === 0 ? (
          <EmptyState
            icon={Search}
            illustration="/assets/illustrations/ill-rocket-launch.webp"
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
