import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  calculateLevelInfo,
  computeAssessmentRecommendation,
  LEARNING_PATHS,
  QUESTS,
  SKILL_CATEGORIES,
  SPECIAL_REWARD_MILESTONES,
} from '../data/catalog';
import {
  getContinueLessonForSubSkill,
  getSubSkillById,
  SUB_SKILLS,
} from '../data/taxonomy';
import { deriveLearningMemorySummary } from '../services/aiTutorService';
import { storageRepository } from '../services/storageRepository';
import {
  AiStudioLaunchIntent,
  AssessmentAnswers,
  AssessmentResult,
  DemoPersonaId,
  LearnerProfile,
  LearningLanguage,
  LearningMemoryState,
  LevelUpEvent,
  PortfolioProject,
  QuestSubmissionInput,
  SkillCategoryId,
  ViewRoute,
} from '../types/skillquest';

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}

interface NavigateOptions {
  questId?: string;
  categoryFilter?: SkillCategoryId | 'all';
  subSkillId?: string;
  lessonId?: string;
}

interface SkillQuestContextValue {
  currentView: ViewRoute;
  selectedQuestId: string;
  selectedSubSkillId: string;
  selectedLessonId: string | null;
  exploreCategoryFilter: SkillCategoryId | 'all';
  profile: LearnerProfile;
  levelInfo: ReturnType<typeof calculateLevelInfo>;
  toast: ToastMessage | null;
  levelUpEvent: LevelUpEvent | null;
  isSwitchingProfile: boolean;
  hasClaimedDailyToday: boolean;
  learningMemory: LearningMemoryState;
  aiStudioLaunchIntent: AiStudioLaunchIntent | null;
  preferredLanguage: LearningLanguage;
  setPreferredLanguage: (lang: LearningLanguage) => void;
  isLessonTheaterActive: boolean;
  setLessonTheaterActive: (active: boolean) => void;
  navigate: (view: ViewRoute, options?: NavigateOptions) => void;
  openSubSkillLesson: (subSkillId: string, lessonId?: string) => void;
  openAiStudio: (intent?: AiStudioLaunchIntent) => void;
  clearAiStudioLaunchIntent: () => void;
  applyTutorMemoryUpdate: (update: {
    understoodTopic?: string;
    gapTopic?: string;
    recommendedNext?: string;
    coachSummary?: string;
  }) => void;
  markTopicUnderstood: (topic: string) => void;
  flagTopicForReview: (topic: string) => void;
  addLearningGoal: (goal: string) => void;
  removeLearningGoal: (goal: string) => void;
  setExploreCategoryFilter: (cat: SkillCategoryId | 'all') => void;
  switchPersona: (personaId: DemoPersonaId) => void;
  resetCurrentProfile: () => void;
  enrollInPath: (pathId: string) => void;
  completeLesson: (
    subSkillId: string,
    lessonId: string,
    xpReward: number,
    quizScore?: number
  ) => void;
  toggleQuestRequirement: (questId: string, reqId: string) => void;
  submitQuestProject: (questId: string, input: QuestSubmissionInput) => Promise<PortfolioProject>;
  completeAssessment: (answers: AssessmentAnswers) => AssessmentResult;
  toggleWeeklyDay: (dayIndex: number) => void;
  claimDailyReward: () => void;
  claimSpecialReward: (threshold: number) => void;
  previewLevelUp: () => void;
  dismissLevelUp: () => void;
  dismissToast: () => void;
  showToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
}

const SkillQuestContext = createContext<SkillQuestContextValue | null>(null);

function evaluateUnlockedAchievements(profile: LearnerProfile): {
  unlockedIds: string[];
  newlyUnlocked: string[];
  bonusXp: number;
} {
  const existing = new Set(profile.unlockedAchievementIds);
  const next = new Set(existing);

  if (profile.assessmentResult) {
    next.add('ach-first-assessment');
  }
  if (profile.completedQuestIds.length >= 1) {
    next.add('ach-first-quest');
  }
  if (profile.enrolledPathIds.length >= 1) {
    next.add('ach-learning-enrolled');
  }
  if (profile.streakDays >= 5) {
    next.add('ach-streak-5');
  }
  if (profile.streakDays >= 10) {
    next.add('ach-streak-10');
  }

  const completedCategories = new Set(
    profile.completedQuestIds
      .map((qid) => QUESTS.find((q) => q.id === qid)?.categoryId)
      .filter(Boolean)
  );
  if (completedCategories.size >= 2) {
    next.add('ach-multi-domain');
  }
  if (profile.completedQuestIds.length >= 5) {
    next.add('ach-quest-sprint');
  }
  if (profile.portfolioProjects.length >= 3) {
    next.add('ach-portfolio-3');
  }
  if (profile.skillsProgress.some((s) => s.proficiency >= 75)) {
    next.add('ach-skill-75');
  }

  const completedAnyPath = LEARNING_PATHS.some((path) =>
    path.questIds.every((qid) => profile.completedQuestIds.includes(qid))
  );
  if (completedAnyPath) {
    next.add('ach-path-complete');
  }

  const projectedLevel = calculateLevelInfo(profile.xp).level;
  if (projectedLevel >= 5) {
    next.add('ach-level-5');
  }
  if (projectedLevel >= 6 || profile.completedQuestIds.length >= 6) {
    next.add('ach-explorer-tier');
  }

  const newlyUnlocked = Array.from(next).filter((id) => !existing.has(id));
  const bonusXp = newlyUnlocked.reduce((sum, id) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    return sum + (ach?.xpBonus ?? 0);
  }, 0);

  return {
    unlockedIds: Array.from(next),
    newlyUnlocked,
    bonusXp,
  };
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function SkillQuestProvider({ children }: { children: React.ReactNode }) {
  const [currentView, setCurrentView] = useState<ViewRoute>('landing');
  const [selectedQuestId, setSelectedQuestId] = useState<string>(QUESTS[0].id);
  const [profile, setProfile] = useState<LearnerProfile>(() => {
    const activeId = storageRepository.getActivePersonaId();
    return storageRepository.loadProfile(activeId);
  });
  const [selectedSubSkillId, setSelectedSubSkillId] = useState<string>(
    () => profile.activeSubSkillId ?? SUB_SKILLS[4]?.id ?? SUB_SKILLS[0].id
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [exploreCategoryFilter, setExploreCategoryFilter] = useState<SkillCategoryId | 'all'>('all');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [isSwitchingProfile, setIsSwitchingProfile] = useState(false);
  const [aiStudioLaunchIntent, setAiStudioLaunchIntent] = useState<AiStudioLaunchIntent | null>(
    null
  );
  const [isLessonTheaterActive, setLessonTheaterActive] = useState(false);

  const showToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = Date.now();
      setToast({ id, title, description, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissLevelUp = useCallback(() => setLevelUpEvent(null), []);

  const persistAndSetProfile = useCallback(
    (updater: (prev: LearnerProfile) => LearnerProfile, sourceLabel?: string) => {
      setProfile((prev) => {
        const prevLevel = calculateLevelInfo(prev.xp).level;
        const updated = updater(prev);
        storageRepository.saveProfile(updated);
        const nextLevel = calculateLevelInfo(updated.xp).level;
        if (nextLevel > prevLevel && sourceLabel) {
          setLevelUpEvent({
            previousLevel: prevLevel,
            newLevel: nextLevel,
            xpGained: updated.xp - prev.xp,
            sourceLabel,
          });
        }
        return updated;
      });
    },
    []
  );

  const navigate = useCallback((view: ViewRoute, options?: NavigateOptions) => {
    if (options?.questId) {
      setSelectedQuestId(options.questId);
    }
    if (options?.categoryFilter) {
      setExploreCategoryFilter(options.categoryFilter);
    }
    if (options?.subSkillId) {
      setSelectedSubSkillId(options.subSkillId);
    }
    if (options?.lessonId !== undefined) {
      setSelectedLessonId(options.lessonId);
    }
    if (view !== 'sub-skill') {
      setLessonTheaterActive(false);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openSubSkillLesson = useCallback(
    (subSkillId: string, lessonId?: string) => {
      const targetLessonId =
        lessonId ??
        getContinueLessonForSubSkill(
          subSkillId,
          profile.completedLessonIds ?? [],
          profile.lastLessonBySubSkill ?? {}
        ).nextLesson.id;

      setSelectedSubSkillId(subSkillId);
      setSelectedLessonId(targetLessonId);
      setCurrentView('sub-skill');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [profile.completedLessonIds, profile.lastLessonBySubSkill]
  );

  const openAiStudio = useCallback((intent?: AiStudioLaunchIntent) => {
    if (intent?.subSkillId) {
      setSelectedSubSkillId(intent.subSkillId);
    }
    if (intent?.lessonId !== undefined) {
      setSelectedLessonId(intent.lessonId);
    }
    setAiStudioLaunchIntent(intent ?? null);
    setCurrentView('ai-studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearAiStudioLaunchIntent = useCallback(() => {
    setAiStudioLaunchIntent(null);
  }, []);

  const preferredLanguage: LearningLanguage =
    profile.preferredLanguage === 'ar'
      ? 'ar'
      : profile.preferredLanguage === 'fr'
        ? 'fr'
        : 'en';

  const setPreferredLanguage = useCallback(
    (lang: LearningLanguage) => {
      persistAndSetProfile((prev) => ({
        ...prev,
        preferredLanguage: lang,
      }));
    },
    [persistAndSetProfile]
  );

  const activeSubSkill = useMemo(
    () => getSubSkillById(selectedSubSkillId) ?? SUB_SKILLS[0],
    [selectedSubSkillId]
  );

  const learningMemory = useMemo(
    () => deriveLearningMemorySummary(profile, activeSubSkill),
    [activeSubSkill, profile]
  );

  const applyTutorMemoryUpdate = useCallback(
    (update: {
      understoodTopic?: string;
      gapTopic?: string;
      recommendedNext?: string;
      coachSummary?: string;
    }) => {
      const understood = update.understoodTopic?.trim();
      const gap = update.gapTopic?.trim();
      const recommendedNext = update.recommendedNext?.trim();
      const coachSummary = update.coachSummary?.trim();
      if (!understood && !gap && !recommendedNext && !coachSummary) return;

      persistAndSetProfile((prev) => {
        const sub = getSubSkillById(selectedSubSkillId) ?? SUB_SKILLS[0];
        const base = deriveLearningMemorySummary(prev, sub);
        let understoodTopics = [...base.understoodTopics];
        let needsReviewTopics = [...base.needsReviewTopics];

        if (understood) {
          understoodTopics = Array.from(new Set([understood, ...understoodTopics])).slice(0, 12);
          needsReviewTopics = needsReviewTopics.filter((t) => t !== understood);
        }
        if (gap) {
          needsReviewTopics = Array.from(new Set([gap, ...needsReviewTopics])).slice(0, 12);
          understoodTopics = understoodTopics.filter((t) => t !== gap);
        }

        return {
          ...prev,
          learningMemory: {
            ...base,
            understoodTopics,
            needsReviewTopics,
            recommendedNextStep: recommendedNext || base.recommendedNextStep,
            lastCoachSummary: coachSummary || base.lastCoachSummary,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [persistAndSetProfile, selectedSubSkillId]
  );

  const markTopicUnderstood = useCallback(
    (topic: string) => {
      const cleaned = topic.trim();
      if (!cleaned) return;
      applyTutorMemoryUpdate({ understoodTopic: cleaned });
    },
    [applyTutorMemoryUpdate]
  );

  const flagTopicForReview = useCallback(
    (topic: string) => {
      const cleaned = topic.trim();
      if (!cleaned) return;
      applyTutorMemoryUpdate({ gapTopic: cleaned });
    },
    [applyTutorMemoryUpdate]
  );

  const addLearningGoal = useCallback(
    (goal: string) => {
      const cleaned = goal.trim();
      if (!cleaned) return;
      persistAndSetProfile((prev) => {
        const sub = getSubSkillById(selectedSubSkillId) ?? SUB_SKILLS[0];
        const base = deriveLearningMemorySummary(prev, sub);
        const nextGoals = Array.from(new Set([cleaned, ...base.learningGoals])).slice(0, 6);
        return {
          ...prev,
          learningMemory: {
            ...base,
            learningGoals: nextGoals,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [persistAndSetProfile, selectedSubSkillId]
  );

  const removeLearningGoal = useCallback(
    (goal: string) => {
      persistAndSetProfile((prev) => {
        const sub = getSubSkillById(selectedSubSkillId) ?? SUB_SKILLS[0];
        const base = deriveLearningMemorySummary(prev, sub);
        return {
          ...prev,
          learningMemory: {
            ...base,
            learningGoals: base.learningGoals.filter((g) => g !== goal),
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [persistAndSetProfile, selectedSubSkillId]
  );

  const switchPersona = useCallback(
    (personaId: DemoPersonaId) => {
      if (personaId === profile.personaId) return;
      setIsSwitchingProfile(true);
      window.setTimeout(() => {
        storageRepository.setActivePersonaId(personaId);
        const loaded = storageRepository.loadProfile(personaId);
        setProfile(loaded);
        setIsSwitchingProfile(false);
        setLevelUpEvent(null);
        showToast(
          `Switched to ${loaded.displayName}`,
          personaId === 'fresh'
            ? 'Fresh Level 1 profile loaded for onboarding exploration.'
            : 'Experienced Level 4 profile loaded with active quests and portfolio.',
          'info'
        );
      }, 180);
    },
    [profile.personaId, showToast]
  );

  const resetCurrentProfile = useCallback(() => {
    const reset = storageRepository.resetProfile(profile.personaId);
    setProfile(reset);
    setLevelUpEvent(null);
    showToast('Demo progress reset', `Restored ${reset.displayName} to initial demo state.`, 'info');
  }, [profile.personaId, showToast]);

  const enrollInPath = useCallback(
    (pathId: string) => {
      const path = LEARNING_PATHS.find((p) => p.id === pathId);
      if (!path) return;
      const alreadyEnrolled = profile.enrolledPathIds.includes(pathId);
      if (alreadyEnrolled) {
        showToast('Already enrolled', `${path.title} is already in My Learning.`, 'info');
        return;
      }
      persistAndSetProfile((prev) => {
        const draft: LearnerProfile = {
          ...prev,
          enrolledPathIds: [...prev.enrolledPathIds, pathId],
        };
        const ach = evaluateUnlockedAchievements(draft);
        return {
          ...draft,
          xp: draft.xp + ach.bonusXp,
          unlockedAchievementIds: ach.unlockedIds,
        };
      }, `Enrolled in ${path.title}`);
      showToast('Path added to My Learning', `Enrolled in ${path.title}.`);
    },
    [persistAndSetProfile, profile.enrolledPathIds, showToast]
  );

  const completeLesson = useCallback(
    (subSkillId: string, lessonId: string, xpReward: number, quizScore?: number) => {
      const subSkill = getSubSkillById(subSkillId);
      const alreadyDone = (profile.completedLessonIds ?? []).includes(lessonId);
      const awardedXp = alreadyDone ? 0 : xpReward;

      persistAndSetProfile(
        (prev) => {
          const existingCompleted = prev.completedLessonIds ?? [];
          const nextCompleted = alreadyDone
            ? existingCompleted
            : [...existingCompleted, lessonId];

          const nextScores = {
            ...(prev.lessonQuizScores ?? {}),
            ...(quizScore !== undefined ? { [lessonId]: quizScore } : {}),
          };

          const nextLastLesson = {
            ...(prev.lastLessonBySubSkill ?? {}),
            [subSkillId]: lessonId,
          };

          const nextSkills = [...prev.skillsProgress];
          if (subSkill && !alreadyDone) {
            const idx = nextSkills.findIndex((s) => s.categoryId === subSkill.categoryId);
            if (idx >= 0) {
              nextSkills[idx] = {
                ...nextSkills[idx],
                proficiency: Math.min(100, nextSkills[idx].proficiency + 4),
              };
            } else {
              nextSkills.push({
                skillName: subSkill.name,
                categoryId: subSkill.categoryId,
                proficiency: 12,
                questsCompleted: 0,
              });
            }
          }

          const draft: LearnerProfile = {
            ...prev,
            xp: prev.xp + awardedXp,
            weeklyEarnedXp: prev.weeklyEarnedXp + awardedXp,
            streakDays: Math.max(1, prev.streakDays),
            completedLessonIds: nextCompleted,
            lessonQuizScores: nextScores,
            lastLessonBySubSkill: nextLastLesson,
            activeSubSkillId: subSkillId,
            skillsProgress: nextSkills,
          };

          const ach = evaluateUnlockedAchievements(draft);
          return {
            ...draft,
            xp: draft.xp + ach.bonusXp,
            unlockedAchievementIds: ach.unlockedIds,
          };
        },
        alreadyDone ? undefined : `Lesson Completed: ${subSkill?.name ?? 'Sub-Skill'}`
      );

      showToast(
        alreadyDone ? 'Lesson progress saved' : `Lesson completed (+${awardedXp} XP)`,
        subSkill
          ? `Progress saved in ${subSkill.name}.`
          : 'Your learning checkpoint has been recorded.'
      );
    },
    [persistAndSetProfile, profile.completedLessonIds, showToast]
  );

  const toggleQuestRequirement = useCallback(
    (questId: string, reqId: string) => {
      persistAndSetProfile((prev) => {
        const current = prev.questChecklist[questId] ?? [];
        const exists = current.includes(reqId);
        const updatedList = exists ? current.filter((id) => id !== reqId) : [...current, reqId];
        return {
          ...prev,
          questChecklist: {
            ...prev.questChecklist,
            [questId]: updatedList,
          },
        };
      });
    },
    [persistAndSetProfile]
  );

  const submitQuestProject = useCallback(
    async (questId: string, input: QuestSubmissionInput): Promise<PortfolioProject> => {
      const quest = QUESTS.find((q) => q.id === questId);
      if (!quest) {
        throw new Error('Quest not found');
      }

      await new Promise((resolve) => window.setTimeout(resolve, 550));

      const cat = SKILL_CATEGORIES.find((c) => c.id === quest.categoryId);
      const path = LEARNING_PATHS.find((p) => p.id === quest.pathId);
      const alreadyCompleted = profile.completedQuestIds.includes(questId);

      const newProject: PortfolioProject = {
        id: `proj-${Date.now()}`,
        questId: quest.id,
        title: input.projectTitle.trim(),
        categoryId: quest.categoryId,
        summary: input.summary.trim(),
        deliverableUrl: input.deliverableUrl.trim(),
        reflection: input.reflection.trim(),
        status: 'Under Review',
        submittedAt: new Date().toISOString().slice(0, 10),
        evaluationFeedback:
          'Deliverable recorded in your SkillQuest portfolio. Ready for peer and mentor rubric verification.',
        evaluatorRole: `${cat?.shortName ?? 'Career'} Review Queue`,
        skillsDemonstrated: path?.skillsFocused.slice(0, 3) ?? [cat?.shortName ?? 'Applied Skill'],
        xpEarned: alreadyCompleted ? 0 : quest.xpReward,
      };

      let awardedXp = alreadyCompleted ? 0 : quest.xpReward;
      let unlockedTitle: string | undefined;

      persistAndSetProfile(
        (prev) => {
          const nextCompletedQuests = alreadyCompleted
            ? prev.completedQuestIds
            : [...prev.completedQuestIds, questId];

          const nextEnrolled = prev.enrolledPathIds.includes(quest.pathId)
            ? prev.enrolledPathIds
            : [...prev.enrolledPathIds, quest.pathId];

          const nextChecklist = {
            ...prev.questChecklist,
            [questId]: quest.requirements.map((r) => r.id),
          };

          const primarySkillName = path?.skillsFocused[0] ?? cat?.shortName ?? 'Applied Execution';
          const existingSkillIdx = prev.skillsProgress.findIndex(
            (s) => s.categoryId === quest.categoryId
          );
          const nextSkills = [...prev.skillsProgress];
          if (existingSkillIdx >= 0) {
            const existing = nextSkills[existingSkillIdx];
            nextSkills[existingSkillIdx] = {
              ...existing,
              proficiency: Math.min(100, existing.proficiency + 18),
              questsCompleted: existing.questsCompleted + (alreadyCompleted ? 0 : 1),
            };
          } else {
            nextSkills.push({
              skillName: primarySkillName,
              categoryId: quest.categoryId,
              proficiency: 32,
              questsCompleted: 1,
            });
          }

          const baseProfile: LearnerProfile = {
            ...prev,
            xp: prev.xp + awardedXp,
            weeklyEarnedXp: prev.weeklyEarnedXp + awardedXp,
            streakDays: Math.max(1, prev.streakDays + (alreadyCompleted ? 0 : 1)),
            enrolledPathIds: nextEnrolled,
            completedQuestIds: nextCompletedQuests,
            questChecklist: nextChecklist,
            portfolioProjects: [newProject, ...prev.portfolioProjects],
            skillsProgress: nextSkills,
          };

          const achResult = evaluateUnlockedAchievements(baseProfile);
          if (achResult.newlyUnlocked.length > 0) {
            const firstAch = ACHIEVEMENTS.find((a) => a.id === achResult.newlyUnlocked[0]);
            unlockedTitle = firstAch?.title;
            awardedXp += achResult.bonusXp;
          }

          return {
            ...baseProfile,
            xp: baseProfile.xp + achResult.bonusXp,
            unlockedAchievementIds: achResult.unlockedIds,
          };
        },
        `Quest Completed: ${quest.title}`
      );

      showToast(
        alreadyCompleted ? 'Portfolio project added' : `Quest completed (+${awardedXp} XP)`,
        unlockedTitle
          ? `Achievement unlocked: ${unlockedTitle}`
          : 'Your project deliverable is now visible in Portfolio.'
      );

      return newProject;
    },
    [persistAndSetProfile, profile.completedQuestIds, showToast]
  );

  const completeAssessment = useCallback(
    (answers: AssessmentAnswers): AssessmentResult => {
      const result = computeAssessmentRecommendation(answers);
      persistAndSetProfile(
        (prev) => {
          const nextEnrolled = prev.enrolledPathIds.includes(result.recommendedPathId)
            ? prev.enrolledPathIds
            : [result.recommendedPathId, ...prev.enrolledPathIds];

          const draft: LearnerProfile = {
            ...prev,
            enrolledPathIds: nextEnrolled,
            weeklyGoalXp: result.weeklyTargetXp,
            assessmentResult: result,
          };

          const ach = evaluateUnlockedAchievements(draft);
          return {
            ...draft,
            xp: draft.xp + ach.bonusXp,
            unlockedAchievementIds: ach.unlockedIds,
          };
        },
        'Career Path Calibrated'
      );

      const recPath = LEARNING_PATHS.find((p) => p.id === result.recommendedPathId);
      showToast(
        'Learning path calibrated',
        `Activated ${recPath?.title ?? 'your recommended track'}.`
      );
      return result;
    },
    [persistAndSetProfile, showToast]
  );

  const toggleWeeklyDay = useCallback(
    (dayIndex: number) => {
      persistAndSetProfile((prev) => {
        const updatedDays = prev.weeklyDays.map((d, idx) =>
          idx === dayIndex
            ? {
                ...d,
                completed: !d.completed,
                minutes: !d.completed ? Math.max(25, d.minutes || 30) : 0,
              }
            : d
        );
        return {
          ...prev,
          weeklyDays: updatedDays,
        };
      });
    },
    [persistAndSetProfile]
  );

  const hasClaimedDailyToday = profile.lastDailyClaimDate === getTodayKey();

  const claimDailyReward = useCallback(() => {
    const today = getTodayKey();
    if (profile.lastDailyClaimDate === today) {
      showToast('Daily reward already claimed', 'Come back tomorrow to extend your streak.', 'info');
      return;
    }

    const dailyBonus = profile.streakDays >= 6 ? 75 : 35;

    persistAndSetProfile((prev) => {
      const nextStreak = prev.streakDays + 1;
      const firstIncompleteIdx = prev.weeklyDays.findIndex((d) => !d.completed);
      const updatedDays = prev.weeklyDays.map((d, idx) =>
        idx === (firstIncompleteIdx >= 0 ? firstIncompleteIdx : prev.weeklyDays.length - 1)
          ? { ...d, completed: true, minutes: Math.max(25, d.minutes || 30) }
          : d
      );

      const draft: LearnerProfile = {
        ...prev,
        xp: prev.xp + dailyBonus,
        weeklyEarnedXp: prev.weeklyEarnedXp + dailyBonus,
        streakDays: nextStreak,
        lastDailyClaimDate: today,
        weeklyDays: updatedDays,
      };

      const ach = evaluateUnlockedAchievements(draft);
      return {
        ...draft,
        xp: draft.xp + ach.bonusXp,
        unlockedAchievementIds: ach.unlockedIds,
      };
    }, 'Daily Streak Reward');

    showToast(
      `Daily streak reward claimed (+${dailyBonus} XP)`,
      profile.streakDays >= 6
        ? '7-day milestone bonus awarded!'
        : 'Streak extended—keep building momentum.'
    );
  }, [persistAndSetProfile, profile.lastDailyClaimDate, profile.streakDays, showToast]);

  const claimSpecialReward = useCallback(
    (threshold: number) => {
      const milestone = SPECIAL_REWARD_MILESTONES.find((m) => m.threshold === threshold);
      if (!milestone) return;
      const alreadyClaimed = (profile.claimedRewardMilestones ?? []).includes(threshold);
      if (alreadyClaimed || profile.unlockedAchievementIds.length < threshold) return;

      persistAndSetProfile((prev) => {
        const claimed = prev.claimedRewardMilestones ?? [];
        if (claimed.includes(threshold)) return prev;
        const draft: LearnerProfile = {
          ...prev,
          xp: prev.xp + milestone.xpReward,
          weeklyEarnedXp: prev.weeklyEarnedXp + milestone.xpReward,
          claimedRewardMilestones: [...claimed, threshold],
        };
        const ach = evaluateUnlockedAchievements(draft);
        return {
          ...draft,
          xp: draft.xp + ach.bonusXp,
          unlockedAchievementIds: ach.unlockedIds,
        };
      }, `Reward Claimed: ${milestone.title}`);

      showToast(
        `${milestone.title} claimed (+${milestone.xpReward} XP)`,
        'Special milestone reward added to your total XP.'
      );
    },
    [
      persistAndSetProfile,
      profile.claimedRewardMilestones,
      profile.unlockedAchievementIds.length,
      showToast,
    ]
  );

  const levelInfo = useMemo(() => calculateLevelInfo(profile.xp), [profile.xp]);

  const previewLevelUp = useCallback(() => {
    setLevelUpEvent({
      previousLevel: levelInfo.level,
      newLevel: levelInfo.level + 1,
      xpGained: levelInfo.xpNeededForNext,
      sourceLabel: 'Demo Preview: Level Progression Celebration',
    });
  }, [levelInfo.level, levelInfo.xpNeededForNext]);

  const value = useMemo<SkillQuestContextValue>(
    () => ({
      currentView,
      selectedQuestId,
      selectedSubSkillId,
      selectedLessonId,
      exploreCategoryFilter,
      profile,
      levelInfo,
      toast,
      levelUpEvent,
      isSwitchingProfile,
      hasClaimedDailyToday,
      learningMemory,
      aiStudioLaunchIntent,
      preferredLanguage,
      setPreferredLanguage,
      isLessonTheaterActive,
      setLessonTheaterActive,
      navigate,
      openSubSkillLesson,
      openAiStudio,
      clearAiStudioLaunchIntent,
      applyTutorMemoryUpdate,
      markTopicUnderstood,
      flagTopicForReview,
      addLearningGoal,
      removeLearningGoal,
      setExploreCategoryFilter,
      switchPersona,
      resetCurrentProfile,
      enrollInPath,
      completeLesson,
      toggleQuestRequirement,
      submitQuestProject,
      completeAssessment,
      toggleWeeklyDay,
      claimDailyReward,
      claimSpecialReward,
      previewLevelUp,
      dismissLevelUp,
      dismissToast,
      showToast,
    }),
    [
      currentView,
      selectedQuestId,
      selectedSubSkillId,
      selectedLessonId,
      exploreCategoryFilter,
      profile,
      levelInfo,
      toast,
      levelUpEvent,
      isSwitchingProfile,
      hasClaimedDailyToday,
      learningMemory,
      aiStudioLaunchIntent,
      preferredLanguage,
      setPreferredLanguage,
      isLessonTheaterActive,
      navigate,
      openSubSkillLesson,
      openAiStudio,
      clearAiStudioLaunchIntent,
      applyTutorMemoryUpdate,
      markTopicUnderstood,
      flagTopicForReview,
      addLearningGoal,
      removeLearningGoal,
      switchPersona,
      resetCurrentProfile,
      enrollInPath,
      completeLesson,
      toggleQuestRequirement,
      submitQuestProject,
      completeAssessment,
      toggleWeeklyDay,
      claimDailyReward,
      claimSpecialReward,
      previewLevelUp,
      dismissLevelUp,
      dismissToast,
      showToast,
    ]
  );

  return <SkillQuestContext.Provider value={value}>{children}</SkillQuestContext.Provider>;
}

export function useSkillQuest() {
  const ctx = useContext(SkillQuestContext);
  if (!ctx) {
    throw new Error('useSkillQuest must be used within SkillQuestProvider');
  }
  return ctx;
}
