import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import { LEARNING_PATHS, normalizeCategoryId, QUESTS, SKILL_CATEGORIES } from '../data/catalog';
import {
  AssessmentAnswers,
  AssessmentResult,
  DifficultyLevel,
  SkillCategoryId,
} from '../types/skillquest';

const CAREER_GOALS: { id: AssessmentAnswers['careerGoal']; title: string; detail: string }[] = [
  {
    id: 'pivot',
    title: 'Transition into a new digital role',
    detail: 'Build demonstrable proof to bridge into AI operations, growth, or product roles.',
  },
  {
    id: 'freelance',
    title: 'Win freelance & consulting clients',
    detail: 'Package repeatable deliverables like conversion audits, SOPs, or pricing models.',
  },
  {
    id: 'advancement',
    title: 'Advance in my current role',
    detail: 'Sharpen executive writing, workflow automation, and systems clarity at work.',
  },
  {
    id: 'startup',
    title: 'Launch or scale a venture',
    detail: 'Validate customer demand, model unit economics, and plan lean product launches.',
  },
];

const EXPERIENCE_LEVELS: { id: DifficultyLevel; title: string; detail: string }[] = [
  {
    id: 'Beginner',
    title: 'Beginner — Building foundations',
    detail: 'New to structured digital workflows; prefer guided step-by-step quests.',
  },
  {
    id: 'Intermediate',
    title: 'Intermediate — Ready to ship',
    detail: 'Have practical work experience and want sharper frameworks and portfolio artifacts.',
  },
  {
    id: 'Advanced',
    title: 'Advanced — Systems & strategy',
    detail: 'Comfortable with complex specs, cohorts, and cross-functional automation.',
  },
];

const WEEKLY_HOURS: { id: AssessmentAnswers['weeklyHours']; title: string; detail: string }[] = [
  {
    id: '2-4',
    title: '2–4 hours per week',
    detail: 'Steady pace · 1 focused quest per week (350 XP weekly goal).',
  },
  {
    id: '5-8',
    title: '5–8 hours per week',
    detail: 'Momentum pace · 2 quests per week (600 XP weekly goal).',
  },
  {
    id: '9+',
    title: '9+ hours per week',
    detail: 'Accelerated sprint · 3+ quests per week (950 XP weekly goal).',
  },
];

export function AssessmentPage() {
  const { profile, completeAssessment, navigate } = useSkillQuest();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [careerGoal, setCareerGoal] = useState<AssessmentAnswers['careerGoal']>(
    profile.assessmentResult?.answers.careerGoal ?? 'pivot'
  );
  const [experienceLevel, setExperienceLevel] = useState<DifficultyLevel>(
    profile.assessmentResult?.answers.experienceLevel ?? 'Beginner'
  );
  const [weeklyHours, setWeeklyHours] = useState<AssessmentAnswers['weeklyHours']>(
    profile.assessmentResult?.answers.weeklyHours ?? '5-8'
  );
  const [focusCategory, setFocusCategory] = useState<SkillCategoryId>(
    profile.assessmentResult?.answers.focusCategory
      ? normalizeCategoryId(profile.assessmentResult.answers.focusCategory)
      : 'artificial-intelligence'
  );

  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const progressPct = result ? 100 : Math.round((step / 4) * 100);

  const handleFinish = () => {
    setIsCalculating(true);
    window.setTimeout(() => {
      const computed = completeAssessment({
        careerGoal,
        experienceLevel,
        weeklyHours,
        focusCategory,
      });
      setResult(computed);
      setIsCalculating(false);
    }, 500);
  };

  if (isCalculating) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="sq-card rounded-2xl p-10 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin mb-4" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-[#F3F4F6] mb-2">
            Calibrating your learning roadmap
          </h1>
          <p className="text-sm text-[#9CA3AF]">
            Matching your goal, availability, and experience level against SkillQuest tracks.
          </p>
        </div>
      </div>
    );
  }

  if (result) {
    const primaryPath = LEARNING_PATHS.find((p) => p.id === result.recommendedPathId);
    const secondaryPath = LEARNING_PATHS.find((p) => p.id === result.secondaryPathId);
    const starterQuests = QUESTS.filter((q) => result.starterQuestIds.includes(q.id));

    return (
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-8">
        <div className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/35 bg-[#080F22] p-6 md:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
          <SectionBackdrop section="recommended-track" variant="banner" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <GamificationIconContainer size="md" tone="lime">
                <AssetIcon name="verified-shield" size="md" glow="lime" />
              </GamificationIconContainer>
              <span className="text-xs font-semibold text-[#B6F36A]">
                Assessment Complete · Recommended Track Activated
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#F3F4F6] mb-3 max-w-2xl">
              Your Recommended Track: {primaryPath?.title}
            </h1>
            <p className="text-sm md:text-base text-[#E5E7EB] leading-relaxed mb-6 max-w-2xl">
              {result.readinessSummary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/12">
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF] mb-1.5">Weekly Target</p>
                <KitStatChip icon="growth-chart" label={`${result.weeklyTargetXp} XP / wk`} tone="lime" />
              </div>
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF] mb-1.5">Difficulty Pacing</p>
                <KitDifficultyBadge difficulty={result.answers.experienceLevel} />
              </div>
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF]">Complementary Skill</p>
                <p className="font-display text-sm font-semibold text-[#BAE6FD] mt-1">
                  {secondaryPath?.title}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
            Recommended Starter Quests
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {starterQuests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={profile.completedQuestIds.includes(quest.id)}
                checkedCount={(profile.questChecklist[quest.id] ?? []).length}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="sq-btn-primary min-h-[46px] px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setStep(1);
            }}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#161E31] hover:border-[#8B5CF6]/60 text-sm font-medium text-[#F3F4F6] transition-colors"
          >
            Recalibrate Answers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-6">
      <div className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/25 bg-[#080D1F] p-5 sm:p-6">
        <SectionBackdrop section="assessment" variant="banner" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
              <span>Skill Calibration Assessment</span>
            </span>
            <span className="font-mono-num text-xs text-[#D1D5DB] tabular-nums">
              Step {step} of 4 · {progressPct}%
            </span>
          </div>
          <XpProgressTrack variant="compact" percent={progressPct} />
        </div>
      </div>

      <div className="sq-card-cyan rounded-2xl p-6 md:p-8 space-y-6">
        {step === 1 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                What is your primary career goal right now?
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                This shapes the complementary track and starter project briefs we prioritize.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {CAREER_GOALS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCareerGoal(opt.id)}
                  className={`text-left rounded-xl border p-4 transition-colors ${
                    careerGoal === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">{opt.title}</p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{opt.detail}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                How would you describe your current experience level?
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                We match your starter quests to challenge you without overwhelming you.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {EXPERIENCE_LEVELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExperienceLevel(opt.id)}
                  className={`text-left rounded-xl border p-4 transition-colors ${
                    experienceLevel === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">{opt.title}</p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{opt.detail}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                How much time can you dedicate each week?
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                Sets a realistic weekly XP target on your SkillQuest dashboard.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {WEEKLY_HOURS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWeeklyHours(opt.id)}
                  className={`text-left rounded-xl border p-4 transition-colors ${
                    weeklyHours === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">{opt.title}</p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{opt.detail}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                Which skill domain do you want to develop first?
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                Pick your lead track—you can always explore additional categories anytime.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {SKILL_CATEGORIES.map((cat) => {
                const assetName = getCategoryAssetName(cat.id);
                const selected = focusCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFocusCategory(cat.id)}
                    className={`text-left rounded-xl border p-3.5 transition-colors flex items-start gap-3 ${
                      selected
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                        : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                    }`}
                  >
                    <GamificationIconContainer size="sm" tone={selected ? 'lime' : 'purple'}>
                      <AssetIcon name={assetName} size="sm" glow={selected ? 'lime' : 'purple'} />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold text-[#F3F4F6] truncate">
                          {cat.order}. {cat.name}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF] mt-0.5 line-clamp-2">
                        {cat.description}
                      </p>
                      <span className="inline-block font-mono-num text-[11px] text-[#B6F36A] mt-1 tabular-nums">
                        {cat.skillCount} sub-skills · {cat.questCount} quests
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate('dashboard') : setStep((step - 1) as 1 | 2 | 3))}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] hover:border-[#8B5CF6]/60 text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{step === 1 ? 'Skip to Dashboard' : 'Back'}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 2 | 3 | 4)}
              className="sq-btn-primary min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] text-[#111827] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>Generate My Path</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-[#9CA3AF]">
        <Compass className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
        <span>Deterministic rule-based path matching · Saved locally to your profile</span>
      </div>
    </div>
  );
}
