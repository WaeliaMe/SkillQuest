import type { LearningLanguage, LearningModule } from '../types/skillquest';
import { compileTrackToModules, type DomainTrackSeed } from './domainCurriculaTypes';
import { DOMAIN_CURRICULA_A } from './domainCurriculaPartA';
import { DOMAIN_CURRICULA_B } from './domainCurriculaPartB';
import { DOMAIN_CURRICULA_C } from './domainCurriculaPartC';
import { DOMAIN_CURRICULA_D } from './domainCurriculaPartD';
import { DOMAIN_CURRICULA_E } from './domainCurriculaPartE';
import { DOMAIN_CURRICULA_F } from './domainCurriculaPartF';
import { DOMAIN_CURRICULA_G } from './domainCurriculaPartG';
import { DOMAIN_CURRICULA_H } from './domainCurriculaPartH';
import { DOMAIN_CURRICULA_I } from './domainCurriculaPartI';

export const DOMAIN_TRACKS: Record<string, DomainTrackSeed> = {
  ...DOMAIN_CURRICULA_A,
  ...DOMAIN_CURRICULA_B,
  ...DOMAIN_CURRICULA_C,
  ...DOMAIN_CURRICULA_D,
  ...DOMAIN_CURRICULA_E,
  ...DOMAIN_CURRICULA_F,
  ...DOMAIN_CURRICULA_G,
  ...DOMAIN_CURRICULA_H,
  ...DOMAIN_CURRICULA_I,
};

export function buildDomainModules(
  subSkillId: string,
  language: LearningLanguage = 'en'
): LearningModule[] | null {
  const track = DOMAIN_TRACKS[subSkillId];
  if (!track) return null;
  return compileTrackToModules(subSkillId, track, language);
}
