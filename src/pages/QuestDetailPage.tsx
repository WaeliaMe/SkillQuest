import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Loader2,
  Send,
  Square,
} from 'lucide-react';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  KitCategoryBadge,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { QuestBannerIllustration } from '../components/ui/FuturisticIllustrations';
import { useSkillQuest } from '../context/SkillQuestContext';
import { LEARNING_PATHS, QUESTS, SKILL_CATEGORIES } from '../data/catalog';

export function QuestDetailPage() {
  const {
    selectedQuestId,
    profile,
    toggleQuestRequirement,
    submitQuestProject,
    navigate,
  } = useSkillQuest();

  const quest = QUESTS.find((q) => q.id === selectedQuestId) ?? QUESTS[0];
  const category = SKILL_CATEGORIES.find((c) => c.id === quest.categoryId);
  const path = LEARNING_PATHS.find((p) => p.id === quest.pathId);

  const checkedIds = profile.questChecklist[quest.id] ?? [];
  const isCompleted = profile.completedQuestIds.includes(quest.id);
  const taskPct = Math.round((checkedIds.length / Math.max(1, quest.requirements.length)) * 100);

  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'resources'>('overview');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [reflection, setReflection] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmittedTitle, setJustSubmittedTitle] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setShowSubmitForm(false);
    setFormError(null);
    setJustSubmittedTitle(null);
    setProjectTitle(`${quest.title} — Deliverable`);
    setDeliverableUrl('');
    setSummary('');
    setReflection('');
  }, [quest.id, quest.title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (projectTitle.trim().length < 4) {
      setFormError('Please enter a descriptive project title (at least 4 characters).');
      return;
    }
    if (summary.trim().length < 15) {
      setFormError('Please write a brief summary of what you built (at least 15 characters).');
      return;
    }

    const safeUrl =
      deliverableUrl.trim() || `https://portfolio.skillquest.demo/${profile.personaId}/${quest.id}`;

    setIsSubmitting(true);
    try {
      const created = await submitQuestProject(quest.id, {
        projectTitle,
        deliverableUrl: safeUrl,
        summary,
        reflection: reflection.trim() || 'Completed all checklist steps and verified output.',
      });
      setJustSubmittedTitle(created.title);
      setShowSubmitForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('quests')}
        className="min-h-[40px] inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Quest Details</span>
      </button>

      {/* Quest Header Card with 3D Pedestal & Alpine Banner */}
      <div className="sq-kit-card rounded-2xl p-5 md:p-7 space-y-5">
        <QuestBannerIllustration
          categoryId={quest.categoryId}
          label={category?.shortName ?? 'Quest'}
        />

        <div className="space-y-3">
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
            {quest.title}
          </h1>

          {/* Metadata badges row matching Quest Details UI kit */}
          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <KitCategoryBadge categoryId={quest.categoryId} />
            <KitDifficultyBadge difficulty={quest.difficulty} />
            <KitStatChip icon="clock" label={`${quest.estimatedMinutes} min`} />
            <KitStatChip icon="sq-emblem-3d" label={`+${quest.xpReward} XP`} tone="lime" />
            {path && (
              <span className="text-[#9CA3AF]">· Track: {path.title}</span>
            )}
          </div>
        </div>

        {/* Overview | Tasks | Resources Tabs matching Quest Details reference */}
        <div
          role="tablist"
          aria-label="Quest sections"
          className="flex items-center gap-6 border-b border-white/10 pt-2"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'tasks', label: `Tasks (${checkedIds.length}/${quest.requirements.length})` },
              { id: 'resources', label: 'Resources' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#8B5CF6] text-[#F3F4F6]'
                    : 'border-transparent text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6 pt-1">
            <div>
              <h2 className="font-display text-base font-bold text-[#F3F4F6] mb-2 inline-flex items-center gap-2">
                <AssetIcon name="lightbulb" size="xs" glow="gold" />
                <span>Quest Overview</span>
              </h2>
              <p className="text-sm md:text-base text-[#D1D5DB] leading-relaxed">
                {quest.description}
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#F3F4F6] mb-3 inline-flex items-center gap-2">
                <AssetIcon name="target" size="xs" glow="purple" />
                <span>Learning Objectives</span>
              </h3>
              <ul className="space-y-2.5">
                {quest.learningObjectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-[#D1D5DB] leading-relaxed"
                  >
                    <span className="font-mono-num text-xs font-semibold text-[#B6F36A] mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-4 pt-1">
            <h2 className="font-display text-base font-bold text-[#F3F4F6] inline-flex items-center gap-2">
              <AssetIcon name="quest-checklist" size="xs" glow="lime" />
              <span>Requirements Checklist</span>
            </h2>

            <XpProgressTrack
              variant="xp"
              percent={taskPct}
              currentValueLabel={`${checkedIds.length} of ${quest.requirements.length} steps`}
              targetValueLabel="Checklist Complete"
            />

            <div className="space-y-3">
              {quest.requirements.map((req) => {
                const checked = checkedIds.includes(req.id);
                return (
                  <button
                    key={req.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleQuestRequirement(quest.id, req.id)}
                    className={`w-full text-left rounded-xl border p-4 flex items-start gap-3.5 transition-colors ${
                      checked
                        ? 'border-[#B6F36A]/45 bg-[#B6F36A]/5'
                        : 'border-white/10 bg-[#0D1222]/80 hover:border-[#8B5CF6]/45'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-[#9CA3AF] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#F3F4F6]">{req.label}</p>
                      <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">{req.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4 pt-1">
            <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222]/80 p-4 flex items-start gap-3">
              <AssetIcon name="verified-shield" size="sm" glow="lime" className="shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#F3F4F6]">
                  Deliverable Guideline
                </h2>
                <p className="text-xs text-[#D1D5DB] mt-1 leading-relaxed">
                  {quest.deliverablePrompt}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222]/80 p-4 flex items-start gap-3">
              <AssetIcon name="certificate" size="sm" glow="purple" className="shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  Evaluation Criteria
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                  Projects are reviewed for clarity of reasoning, concrete real-world applicability,
                  completeness across all three checklist tasks, and concise reflection on tradeoffs.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Primary Submit Project Action */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1.5 text-[#B6F36A] font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Quest Completed &amp; Recorded in Portfolio</span>
              </span>
            ) : (
              <span className="text-[#9CA3AF] tabular-nums">
                {checkedIds.length} of {quest.requirements.length} checklist tasks complete
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitForm((prev) => !prev)}
            className="sq-btn-primary min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isCompleted ? 'Submit Another Version' : 'Submit Project'}</span>
          </button>
        </div>
      </div>

      {/* Success Banner after Submission */}
      {justSubmittedTitle && (
        <div className="rounded-2xl border border-[#B6F36A]/50 bg-[#B6F36A]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#B6F36A] mb-1">Submission Recorded</p>
            <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
              {justSubmittedTitle} added to your Portfolio
            </h2>
            <p className="text-xs text-[#D1D5DB] mt-1">
              Your XP and skill progress have been updated automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('portfolio')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] text-[#111827] text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>View Portfolio</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Project Submission Form */}
      {showSubmitForm && (
        <form
          onSubmit={handleSubmit}
          className="sq-card rounded-2xl border-[#8B5CF6]/55 p-6 md:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
              Submit Quest Deliverable
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-1">{quest.deliverablePrompt}</p>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="sq-proj-title" className="block text-xs font-medium text-[#D1D5DB]">
                Project Title
              </label>
              <input
                id="sq-proj-title"
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sq-proj-url" className="block text-xs font-medium text-[#D1D5DB]">
                Deliverable Link (optional in prototype)
              </label>
              <input
                id="sq-proj-url"
                type="url"
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://notion.so/... or GitHub Gist"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sq-proj-summary" className="block text-xs font-medium text-[#D1D5DB]">
              Deliverable Summary &amp; Outcome
            </label>
            <textarea
              id="sq-proj-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              placeholder="Describe what you produced, key decisions made, and measurable impact..."
              className="w-full p-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sq-proj-reflection"
              className="block text-xs font-medium text-[#D1D5DB]"
            >
              Key Takeaway / Lesson Learned
            </label>
            <input
              id="sq-proj-reflection"
              type="text"
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What changed in your approach during this quest?"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSubmitForm(false)}
              className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#F3F4F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] disabled:opacity-60 text-[#111827] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Recording Submission...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Confirm &amp; Claim +{quest.xpReward} XP</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
