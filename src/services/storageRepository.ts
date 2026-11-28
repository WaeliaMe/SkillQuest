import { getInitialProfile, normalizeCategoryId } from '../data/catalog';
import { DataRepository, DemoPersonaId, LearnerProfile } from '../types/skillquest';

const ACTIVE_PERSONA_KEY = 'skillquest.v1.activePersona';
const PROFILE_KEY_PREFIX = 'skillquest.v1.profile.';

function normalizeStoredProfile(rawProfile: LearnerProfile): LearnerProfile {
  return {
    ...rawProfile,
    completedLessonIds: rawProfile.completedLessonIds ?? [],
    lessonQuizScores: rawProfile.lessonQuizScores ?? {},
    lastLessonBySubSkill: rawProfile.lastLessonBySubSkill ?? {},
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
 * Isolated behind the DataRepository interface so future Supabase + Pi Network
 * user persistence can replace this adapter without changing UI components.
 */
export const storageRepository: DataRepository = {
  getActivePersonaId(): DemoPersonaId {
    if (typeof window === 'undefined') return 'experienced';
    const raw = window.localStorage.getItem(ACTIVE_PERSONA_KEY);
    return raw === 'fresh' ? 'fresh' : 'experienced';
  },

  setActivePersonaId(personaId: DemoPersonaId): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ACTIVE_PERSONA_KEY, personaId);
  },

  loadProfile(personaId: DemoPersonaId): LearnerProfile {
    if (typeof window === 'undefined') return getInitialProfile(personaId);
    try {
      const raw = window.localStorage.getItem(`${PROFILE_KEY_PREFIX}${personaId}`);
      if (!raw) {
        const fresh = getInitialProfile(personaId);
        this.saveProfile(fresh);
        return fresh;
      }
      return normalizeStoredProfile(JSON.parse(raw) as LearnerProfile);
    } catch {
      return getInitialProfile(personaId);
    }
  },

  saveProfile(profile: LearnerProfile): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        `${PROFILE_KEY_PREFIX}${profile.personaId}`,
        JSON.stringify(profile)
      );
    } catch {
      // Ignore quota errors in restricted preview modes
    }
  },

  resetProfile(personaId: DemoPersonaId): LearnerProfile {
    const fresh = getInitialProfile(personaId);
    this.saveProfile(fresh);
    return fresh;
  },
};
