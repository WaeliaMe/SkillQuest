import React, { useMemo, useState } from 'react';
import { Search, Target } from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
import { AssetIcon, KitStatChip } from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { useSkillQuest } from '../context/SkillQuestContext';
import { QUESTS, SKILL_CATEGORIES } from '../data/catalog';
import { SkillCategoryId } from '../types/skillquest';

export function QuestsPage() {
  const { profile, navigate } = useSkillQuest();
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'daily'>('all');
  const [categoryFilter, setCategoryFilter] = useState<SkillCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredQuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUESTS.filter((quest) => {
      const isDone = profile.completedQuestIds.includes(quest.id);
      if (statusFilter === 'active' && isDone) return false;
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'daily' && !quest.isDailyQuest) return false;
      if (categoryFilter !== 'all' && quest.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        quest.title.toLowerCase().includes(q) ||
        quest.summary.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, profile.completedQuestIds, query, statusFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <GamificationIconContainer size="md" tone="purple">
            <AssetIcon name="target-growth" size="md" glow="purple" />
          </GamificationIconContainer>
          <div>
            <p className="text-xs font-semibold text-[#B6F36A] mb-1">Practical Challenges</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#F3F4F6]">
              Skill Quests
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Complete structured tasks, submit tangible deliverables, and earn XP toward your next
              rank tier.
            </p>
          </div>
        </div>

        <KitStatChip
          icon="quest-checklist"
          label={`${profile.completedQuestIds.length} / ${QUESTS.length} quests completed`}
          tone="lime"
          className="px-3 py-1.5 text-xs self-start md:self-auto"
        />
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search quests by title or topic..."
              aria-label="Search quests"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#8B5CF6]/25 bg-[#161E31] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter quests by status"
            className="inline-flex items-center p-1 rounded-xl border border-[#8B5CF6]/20 bg-[#0D1322] self-start overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'All Quests' },
                { id: 'daily', label: 'Daily' },
                { id: 'active', label: 'To Complete' },
                { id: 'completed', label: 'Completed' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F3F4F6]'
                : 'border-white/10 bg-[#161E31] text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            All Domains
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat.id
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F3F4F6]'
                  : 'border-white/10 bg-[#161E31] text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Quests Grid */}
      {filteredQuests.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No quests match your current filter"
          description="Clear your search query or switch status tabs to explore all available challenges."
          actionLabel="Show All Quests"
          onAction={() => {
            setStatusFilter('all');
            setCategoryFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuests.map((quest) => {
            const isDone = profile.completedQuestIds.includes(quest.id);
            const checkedCount = (profile.questChecklist[quest.id] ?? []).length;

            return (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={isDone}
                checkedCount={checkedCount}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
