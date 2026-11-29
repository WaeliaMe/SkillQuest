import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Play,
  Sparkles,
} from 'lucide-react';
import { LessonTheater } from '../components/ai/LessonTheater';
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
import { useSkillQuest } from '../context/SkillQuestContext';
import { QUESTS, SKILL_CATEGORIES } from '../data/catalog';
import {
  getAllLessonsForSubSkill,
  getContinueLessonForSubSkill,
  getModulesForSubSkill,
  getSubSkillById,
  SUB_SKILLS,
} from '../data/taxonomy';
import { aiTutorService, TutorStatusInfo } from '../services/aiTutorService';

export function SubSkillDetailPage() {
  const {
    selectedSubSkillId,
    selectedLessonId,
    profile,
    preferredLanguage,
    setLessonTheaterActive,
    navigate,
    openSubSkillLesson,
    openAiStudio,
  } = useSkillQuest();
  const isArLang = preferredLanguage === 'ar';
  const isFrLang = preferredLanguage === 'fr';
  const tr = (en: string, ar: string, fr: string) =>
    isArLang ? ar : isFrLang ? fr : en;

  const subSkill = useMemo(
    () => getSubSkillById(selectedSubSkillId) ?? SUB_SKILLS[0],
    [selectedSubSkillId]
  );

  const category = useMemo(
    () => SKILL_CATEGORIES.find((c) => c.id === subSkill.categoryId) ?? SKILL_CATEGORIES[0],
    [subSkill.categoryId]
  );

  const modules = useMemo(() => getModulesForSubSkill(subSkill.id), [subSkill.id]);
  const allLessons = useMemo(() => getAllLessonsForSubSkill(subSkill.id), [subSkill.id]);

  const continueInfo = useMemo(
    () =>
      getContinueLessonForSubSkill(
        subSkill.id,
        profile.completedLessonIds ?? [],
        profile.lastLessonBySubSkill ?? {}
      ),
    [subSkill.id, profile.completedLessonIds, profile.lastLessonBySubSkill]
  );

  const activeLesson = useMemo(() => {
    if (selectedLessonId) {
      const matched = allLessons.find((l) => l.id === selectedLessonId);
      if (matched) return matched;
    }
    return continueInfo.nextLesson;
  }, [allLessons, continueInfo.nextLesson, selectedLessonId]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeLesson.moduleId) ?? modules[0],
    [activeLesson.moduleId, modules]
  );

  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    activeIndex >= 0 && activeIndex < allLessons.length - 1 ? allLessons[activeIndex + 1] : null;

  const completedSet = useMemo(
    () => new Set(profile.completedLessonIds ?? []),
    [profile.completedLessonIds]
  );

  const linkedQuests = useMemo(
    () =>
      subSkill.questIds
        .map((qid) => QUESTS.find((q) => q.id === qid))
        .filter((q): q is NonNullable<typeof q> => Boolean(q)),
    [subSkill.questIds]
  );

  // Syllabus overview by default; clicking Start Lesson or any lesson opens the dedicated AI Lesson Theater
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [tutorStatus, setTutorStatus] = useState<TutorStatusInfo | null>(null);

  useEffect(() => {
    setTheaterOpen(false);
    setLessonTheaterActive(false);
  }, [setLessonTheaterActive, subSkill.id]);

  useEffect(() => {
    setLessonTheaterActive(theaterOpen);
    return () => setLessonTheaterActive(false);
  }, [setLessonTheaterActive, theaterOpen]);

  useEffect(() => {
    let cancelled = false;
    void aiTutorService.checkStatus().then((info) => {
      if (!cancelled) setTutorStatus(info);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLaunchTheater = (lessonId: string) => {
    openSubSkillLesson(subSkill.id, lessonId);
    setTheaterOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (theaterOpen) {
    return (
      <LessonTheater
        subSkill={subSkill}
        lesson={activeLesson}
        moduleTitle={activeModule.title}
        totalLessonsCount={allLessons.length}
        nextLesson={nextLesson}
        firstLinkedQuestId={linkedQuests[0]?.id}
        onExitToSyllabus={() => {
          setTheaterOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectLesson={(lessonId) => {
          openSubSkillLesson(subSkill.id, lessonId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  const assetName = getCategoryAssetName(subSkill.categoryId);
  const isAr = preferredLanguage === 'ar';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('explore', { categoryFilter: subSkill.categoryId })}
          className="min-h-[40px] inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
        >
          <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
          <span>{tr(`Back to ${category.name}`, `العودة إلى ${category.shortName}`, `Retour à ${category.shortName}`)}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openAiStudio({
                subSkillId: subSkill.id,
                lessonId: activeLesson.id,
                mode: 'teach-me',
              })
            }
            className="sq-glass-btn min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
            <span>{tr('AI Learning Studio', 'استوديو التعلّم الذكي', 'Studio IA')}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('my-learning')}
            className="sq-glass-btn min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium text-[#F3F4F6] inline-flex items-center gap-2"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
            <span>{tr('My Learning', 'مساراتي', 'Mon apprentissage')}</span>
          </button>
        </div>
      </div>

      {/* Sub-Skill & Learning Path Header Card */}
      <section className="sq-kit-card rounded-2xl p-5 md:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <GamificationIconContainer
              size="lg"
              tone={continueInfo.progressPercent >= 100 ? 'lime' : 'purple'}
            >
              <AssetIcon
                name={assetName}
                size="lg"
                glow={continueInfo.progressPercent >= 100 ? 'lime' : 'purple'}
              />
            </GamificationIconContainer>

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <KitCategoryBadge categoryId={subSkill.categoryId} label={category.shortName} />
                <KitDifficultyBadge difficulty={subSkill.difficulty} />
                <KitStatChip icon="clock" label={`${subSkill.estimatedHours} hrs`} />
                <KitStatChip
                  icon="learn-books"
                  label={`${continueInfo.completedCount}/${continueInfo.totalCount} lessons`}
                  tone="purple"
                />
                {tutorStatus && (
                  <span
                    className={`font-mono-num text-[11px] px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${
                      tutorStatus.available
                        ? 'border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]'
                        : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        tutorStatus.available ? 'bg-[#B6F36A]' : 'bg-amber-400'
                      }`}
                    />
                    <span>
                      {tutorStatus.available
                        ? tr('Interactive AI Teacher Ready', 'المعلّم الذكي جاهز', 'Professeur IA prêt')
                        : tr('AI Key Needed', 'مفتاح الذكاء مطلوب', 'Clé IA requise')}
                    </span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
                {subSkill.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#C4B5FD] font-medium">
                {tr('Learning Path:', 'مسار التعلّم:', 'Parcours :')}{' '}
                <span className="text-[#F3F4F6]">{subSkill.learningPathTitle}</span> —{' '}
                {subSkill.learningPathSummary}
              </p>
              <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-2xl">
                {isAr
                  ? 'عند الضغط على ابدأ الدرس تدخل مباشرة إلى شاشة الدرس التفاعلية: شرح بصري بمخططات تفاعلية، صوت طبيعي مع إبراز الكلمات داخل النص، وتقييم عملي يفتح الدرس التالي.'
                  : 'Click Start Lesson to launch the Interactive AI Lesson Theater: real-time voice teacher with word-by-word highlighting, clickable diagrams, and guided practice evaluation.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <KitCircularProgress percent={continueInfo.progressPercent} size={60} strokeWidth={5} />
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleLaunchTheater(continueInfo.nextLesson.id)}
                className="sq-btn-primary min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-bold text-white inline-flex items-center gap-2 whitespace-nowrap shadow-[0_12px_28px_-10px_rgba(139,92,246,0.9)]"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>
                  {continueInfo.completedCount > 0 && continueInfo.progressPercent < 100
                    ? tr(
                        `Continue: Lesson ${continueInfo.nextLesson.order}`,
                        `متابعة: الدرس ${continueInfo.nextLesson.order}`,
                        `Continuer : Leçon ${continueInfo.nextLesson.order}`
                      )
                    : continueInfo.progressPercent >= 100
                      ? tr('Review in AI Theater', 'مراجعة الدرس التفاعلي', 'Revoir en mode IA')
                      : tr('Start Lesson', 'ابدأ الدرس', 'Commencer la leçon')}
                </span>
              </button>
              {continueInfo.lastCompletedLesson && (
                <p className="text-[11px] text-[#9CA3AF]">
                  {tr('Last completed:', 'آخر درس مكتمل:', 'Dernière complétée :')} L
                  {continueInfo.lastCompletedLesson.order} · {continueInfo.lastCompletedLesson.title}
                </p>
              )}
            </div>
          </div>
        </div>

        <XpProgressTrack
          variant="xp"
          percent={continueInfo.progressPercent}
          currentValueLabel={tr(
            `${continueInfo.completedCount} of ${continueInfo.totalCount} lessons complete`,
            `${continueInfo.completedCount} من ${continueInfo.totalCount} دروس مكتملة`,
            `${continueInfo.completedCount} sur ${continueInfo.totalCount} leçons`
          )}
          targetValueLabel={tr('Path Mastery', 'إتقان المسار', 'Maîtrise du parcours')}
        />
      </section>

      {/* Curriculum Modules & Lessons Syllabus Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6]">
              {tr('Interactive Curriculum Syllabus', 'منهج الدروس التفاعلي', 'Programme du cours')}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              {tr(
                'Select any lesson below to open it inside the dedicated AI Lesson Theater.',
                'اختر أي درس أدناه لفتحه مباشرة في شاشة الدرس التفاعلية.',
                'Sélectionnez une leçon pour ouvrir le théâtre d’apprentissage IA.'
              )}
            </p>
          </div>
          <span className="font-mono-num text-xs text-[#B6F36A]">
            {modules.length} {tr('modules', 'وحدات', 'modules')} · {allLessons.length}{' '}
            {tr('lessons', 'دروس', 'leçons')}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="sq-kit-card rounded-2xl p-5 space-y-3.5"
            >
              <div className="pb-2.5 border-b border-white/10">
                <p className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#B6F36A]">
                  Module 0{mod.order}
                </p>
                <h3 className="font-display text-base font-bold text-[#F3F4F6] mt-0.5">
                  {mod.title.replace(/^Module \d+:\s*/, '')}
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">{mod.summary}</p>
              </div>

              <div className="space-y-2">
                {mod.lessons.map((lesson) => {
                  const done = completedSet.has(lesson.id);
                  const isRecommendedNext = lesson.id === continueInfo.nextLesson.id;
                  const score = profile.lessonQuizScores?.[lesson.id];

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleLaunchTheater(lesson.id)}
                      className={`w-full text-left rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 transition-all ${
                        isRecommendedNext
                          ? 'border-[#8B5CF6]/70 bg-[#8B5CF6]/15 hover:bg-[#8B5CF6]/25'
                          : done
                            ? 'border-[#B6F36A]/35 bg-[#B6F36A]/5 hover:border-[#B6F36A]/65'
                            : 'border-white/10 bg-[#0B1022]/85 hover:border-[#8B5CF6]/55'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {done ? (
                          <CheckCircle2
                            className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <span
                            className={`w-5 h-5 rounded-full border text-[10px] font-mono-num font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                              isRecommendedNext
                                ? 'border-[#8B5CF6] bg-[#8B5CF6] text-white'
                                : 'border-[#9CA3AF]/50 text-[#9CA3AF]'
                            }`}
                          >
                            {lesson.order}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6] leading-snug">
                              {lesson.title}
                            </p>
                            {isRecommendedNext && !done && (
                              <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full bg-[#B6F36A]/15 border border-[#B6F36A]/45 text-[#B6F36A]">
                                Up Next
                              </span>
                            )}
                          </div>
                          <p className="font-mono-num text-[11px] text-[#9CA3AF] mt-0.5">
                            {lesson.durationMinutes}m · +{lesson.xpReward} XP
                            {score !== undefined ? ` · Eval ${score}%` : ''}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C4B5FD] shrink-0">
                        <span className="hidden sm:inline">
                          {done ? tr('Review', 'مراجعة', 'Revoir') : tr('Open', 'فتح', 'Ouvrir')}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#B6F36A] ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Linked Real-World Quests */}
      {linkedQuests.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
              Real-World Quests &amp; Projects for {subSkill.name}
            </h2>
            <span className="font-mono-num text-xs text-[#9CA3AF]">
              {linkedQuests.length} quest{linkedQuests.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {linkedQuests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={profile.completedQuestIds.includes(quest.id)}
                checkedCount={(profile.questChecklist[quest.id] ?? []).length}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
