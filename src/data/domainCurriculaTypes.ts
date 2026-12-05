import type { LearningLanguage, LearningModule, Lesson } from '../types/skillquest';

export interface BiText {
  en: string;
  ar: string;
}

export interface BiList {
  en: string[];
  ar: string[];
}

export interface DomainLessonSeed {
  title: BiText;
  concept: BiText;
  example: string;
  outline: BiList;
  objective: BiText;
  exerciseTitle: BiText;
  exercisePrompt: BiText;
  exerciseSteps: BiList;
  exerciseHint: BiText;
  quizQuestion: BiText;
  quizOptions: BiList;
  quizExplanation: BiText;
}

export interface DomainTrackSeed {
  moduleTitles: [BiText, BiText, BiText];
  moduleSummaries: [BiText, BiText, BiText];
  lessons: DomainLessonSeed[];
}

export function bt(en: string, ar: string): BiText {
  return { en, ar };
}

export function bl(en: string[], ar: string[]): BiList {
  return { en, ar };
}

export function pickText(text: BiText, language: LearningLanguage): string {
  return language === 'ar' ? text.ar : text.en;
}

export function pickList(list: BiList, language: LearningLanguage): string[] {
  return language === 'ar' ? list.ar : list.en;
}

export function makeDomainLesson(
  titleEn: string,
  titleAr: string,
  conceptEn: string,
  conceptAr: string,
  example: string,
  outlineEn: string[],
  outlineAr: string[],
  exTitleEn: string,
  exTitleAr: string,
  exPromptEn: string,
  exPromptAr: string,
  exStepsEn: string[],
  exStepsAr: string[],
  quizQEn: string,
  quizQAr: string,
  quizOptsEn: [string, string, string, string],
  quizOptsAr: [string, string, string, string],
  quizExpEn: string,
  quizExpAr: string
): DomainLessonSeed {
  return {
    title: bt(titleEn, titleAr),
    concept: bt(conceptEn, conceptAr),
    example,
    outline: bl(outlineEn, outlineAr),
    objective: bt(conceptEn, conceptAr),
    exerciseTitle: bt(exTitleEn, exTitleAr),
    exercisePrompt: bt(exPromptEn, exPromptAr),
    exerciseSteps: bl(exStepsEn, exStepsAr),
    exerciseHint: bt(
      `Focus on concrete numbers, code, or step-by-step reasoning from "${titleEn}".`,
      `ركّز على الأرقام الواقعية أو الأمثلة العملية والخطوات المنهجية من درس "${titleAr}".`
    ),
    quizQuestion: bt(quizQEn, quizQAr),
    quizOptions: bl(quizOptsEn, quizOptsAr),
    quizExplanation: bt(quizExpEn, quizExpAr),
  };
}

export function compileTrackToModules(
  subSkillId: string,
  track: DomainTrackSeed,
  language: LearningLanguage = 'en'
): LearningModule[] {
  const rewards = [40, 45, 55, 55, 65, 80];

  const lessons: Lesson[] = track.lessons.slice(0, 6).map((seed, idx) => {
    const modIndex = Math.floor(idx / 2) + 1;
    const lessonInMod = (idx % 2) + 1;
    const outline = pickList(seed.outline, language);
    const steps = pickList(seed.exerciseSteps, language);

    return {
      id: `${subSkillId}-m${modIndex}-l${lessonInMod}`,
      moduleId: `${subSkillId}-m${modIndex}`,
      subSkillId,
      order: idx + 1,
      title: pickText(seed.title, language),
      sessionCount: outline.length,
      sessionOutline: outline,
      xpReward: rewards[idx] ?? 50,
      objectives: [
        pickText(seed.objective, language),
        steps[0] ?? outline[1] ?? pickText(seed.title, language),
        steps[1] ?? outline[outline.length - 1] ?? pickText(seed.exerciseTitle, language),
      ],
      conceptSummary: pickText(seed.concept, language),
      practicalExample: seed.example,
      exercise: {
        title: pickText(seed.exerciseTitle, language),
        prompt: pickText(seed.exercisePrompt, language),
        hint: pickText(seed.exerciseHint, language),
        deliverableSteps: steps,
      },
      quiz: {
        question: pickText(seed.quizQuestion, language),
        options: pickList(seed.quizOptions, language),
        correctIndex: 0,
        explanation: pickText(seed.quizExplanation, language),
      },
    };
  });

  return [0, 1, 2].map((modIdx) => ({
    id: `${subSkillId}-m${modIdx + 1}`,
    subSkillId,
    order: modIdx + 1,
    title: pickText(track.moduleTitles[modIdx], language),
    summary: pickText(track.moduleSummaries[modIdx], language),
    lessons: lessons.slice(modIdx * 2, modIdx * 2 + 2),
  }));
}
