import { getInitialProfile } from '../data/catalog';
import { DataRepository, DemoPersonaId, LearnerProfile } from '../types/skillquest';

const ACTIVE_PERSONA_KEY = 'skillquest.v1.activePersona';
const PROFILE_KEY_PREFIX = 'skillquest.v1.profile.';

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
      return JSON.parse(raw) as LearnerProfile;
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
