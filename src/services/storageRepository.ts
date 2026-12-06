import { getInitialProfile, normalizeCategoryId } from '../data/catalog';
import { DataRepository, DemoPersonaId, LearnerProfile } from '../types/skillquest';

const PROFILE_KEY_V2 = 'skillquest.v2.profile.learner';
const LEGACY_FRESH_KEY_V1 = 'skillquest.v1.profile.fresh';

function normalizeStoredProfile(rawProfile: LearnerProfile): LearnerProfile {
  const cleanedName =
    rawProfile.displayName === 'Alex Rivera' || rawProfile.displayName === 'Maya Lin'
      ? 'SkillQuest Learner'
      : rawProfile.displayName || 'SkillQuest Learner';
  const cleanedHandle =
    rawProfile.handle === 'alexrivera.pi' || rawProfile.handle === 'mayalin.pi'
      ? 'learner'
      : rawProfile.handle || 'learner';

  return {
    ...rawProfile,
    personaId: 'learner',
    displayName: cleanedName,
    handle: cleanedHandle,
    skillTokens: typeof rawProfile.skillTokens === 'number' ? rawProfile.skillTokens : 0,
    miningStreakDays: typeof rawProfile.miningStreakDays === 'number' ? rawProfile.miningStreakDays : 0,
    miningPowerLevel: typeof rawProfile.miningPowerLevel === 'number' ? rawProfile.miningPowerLevel : 1,
    tokenHistory: Array.isArray(rawProfile.tokenHistory) ? rawProfile.tokenHistory : [],
    testPiBalance:
      typeof rawProfile.testPiBalance === 'number' && Number.isFinite(rawProfile.testPiBalance)
        ? Math.max(0, Math.round(rawProfile.testPiBalance * 10000) / 10000)
        : 0,
    piWalletAddress: typeof rawProfile.piWalletAddress === 'string' ? rawProfile.piWalletAddress : '',
    walletHistory: Array.isArray(rawProfile.walletHistory) ? rawProfile.walletHistory.slice(0, 50) : [],
    subscription:
      rawProfile.subscription && typeof rawProfile.subscription === 'object'
        ? rawProfile.subscription
        : null,
    completedLessonIds: rawProfile.completedLessonIds ?? [],
    lessonQuizScores: rawProfile.lessonQuizScores ?? {},
    lastLessonBySubSkill: rawProfile.lastLessonBySubSkill ?? {},
    lessonSessionProgress: rawProfile.lessonSessionProgress ?? {},
    questChecklist: rawProfile.questChecklist ?? {},
    portfolioProjects: (rawProfile.portfolioProjects ?? []).map((p) => ({
      ...p,
      categoryId: normalizeCategoryId(p.categoryId),
    })),
    skillsProgress: (rawProfile.skillsProgress ?? []).map((s) => ({
      ...s,
      categoryId: normalizeCategoryId(s.categoryId),
    })),
    assessmentResult: rawProfile.assessmentResult
      ? {
          ...rawProfile.assessmentResult,
          answers: {
            ...rawProfile.assessmentResult.answers,
            focusCategory: normalizeCategoryId(rawProfile.assessmentResult.answers.focusCategory),
          },
        }
      : null,
    learningMemory: rawProfile.learningMemory
      ? {
          understoodTopics: Array.isArray(rawProfile.learningMemory.understoodTopics)
            ? rawProfile.learningMemory.understoodTopics
            : [],
          needsReviewTopics: Array.isArray(rawProfile.learningMemory.needsReviewTopics)
            ? rawProfile.learningMemory.needsReviewTopics
            : [],
          learningGoals: Array.isArray(rawProfile.learningMemory.learningGoals)
            ? rawProfile.learningMemory.learningGoals
            : [],
          recommendedNextStep: rawProfile.learningMemory.recommendedNextStep,
          lastCoachSummary: rawProfile.learningMemory.lastCoachSummary,
          updatedAt: rawProfile.learningMemory.updatedAt,
        }
      : undefined,
  };
}

/**
 * LocalStorage implementation of DataRepository.
 * Isolated behind the DataRepository interface so Firestore + Pi Network
 * user persistence syncs cleanly without changing UI components.
 */
export const storageRepository: DataRepository = {
  getActivePersonaId(): DemoPersonaId {
    return 'learner';
  },

  loadProfile(): LearnerProfile {
    if (typeof window === 'undefined') return getInitialProfile();
    try {
      const rawV2 = window.localStorage.getItem(PROFILE_KEY_V2);
      if (rawV2) {
        return normalizeStoredProfile(JSON.parse(rawV2) as LearnerProfile);
      }

      const rawLegacyFresh = window.localStorage.getItem(LEGACY_FRESH_KEY_V1);
      if (rawLegacyFresh) {
        const parsed = JSON.parse(rawLegacyFresh) as LearnerProfile;
        const hasRealProgress =
          (parsed.xp ?? 0) > 0 ||
          (parsed.completedQuestIds?.length ?? 0) > 0 ||
          (parsed.completedLessonIds?.length ?? 0) > 0 ||
          Boolean(parsed.assessmentResult);
        if (hasRealProgress) {
          const migrated = normalizeStoredProfile(parsed);
          this.saveProfile(migrated);
          return migrated;
        }
      }

      const fresh = getInitialProfile();
      this.saveProfile(fresh);
      return fresh;
    } catch {
      return getInitialProfile();
    }
  },

  saveProfile(profile: LearnerProfile): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        PROFILE_KEY_V2,
        JSON.stringify({ ...profile, personaId: 'learner' })
      );
    } catch {
      // Ignore quota errors in restricted preview modes
    }
  },

  resetProfile(): LearnerProfile {
    const fresh = getInitialProfile();
    this.saveProfile(fresh);
    return fresh;
  },
};
