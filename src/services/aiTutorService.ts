import { SKILL_CATEGORIES } from '../data/catalog';
import {
  getAllLessonsForSubSkill,
  getLocalizedCategory,
  getLocalizedSubSkill,
  getModulesForSubSkill,
} from '../data/taxonomy';
import { translateTriOrMulti } from '../lib/languages';
import type {
  DifficultyLevel,
  ImageProviderChoice,
  ImageQualityMode,
  LearnerProfile,
  LearningBoardAnalogyBlock,
  LearningBoardData,
  LearningLanguage,
  LearningMemoryState,
  Lesson,
  LessonEvaluationResult,
  SkillCategoryId,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
  VideoLessonScene,
} from '../types/skillquest';

export type TutorMode =
  | 'teach-concept'
  | 'step-by-step'
  | 'generate-example'
  | 'evaluate-answer'
  | 'recommend-next';

export interface TutorStatusInfo {
  available: boolean;
  model: string;
  ttsModel?: string;
  imageProviders?: {
    gemini: boolean;
    openai: boolean;
  };
}

export interface TutorContextSnapshot {
  learnerName?: string;
  learnerLevel: number;
  preferredDifficulty: DifficultyLevel;
  categoryId: SkillCategoryId;
  categoryName: string;
  subSkillId: string;
  subSkillName: string;
  learningPathTitle: string;
  moduleTitle: string;
  lessonId: string;
  lessonTitle: string;
  lessonObjectives: string[];
  conceptSummary: string;
  practicalExample: string;
  exerciseTitle: string;
  exercisePrompt: string;
  learnerNotes?: string;
  completedLessonIds: string[];
  completedQuestIds: string[];
  recentQuizScores: Record<string, number>;
}

export interface TutorHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorStudioRequest {
  mode: StudioLearningMode;
  message: string;
  language?: LearningLanguage;
  context: TutorContextSnapshot;
  learningMemory?: LearningMemoryState;
  history?: TutorHistoryTurn[];
}

export interface TutorMemoryUpdate {
  understoodTopic?: string;
  gapTopic?: string;
  recommendedNext?: string;
}

export interface TutorStudioResponse {
  reply: string;
  cycleStage: TeachingCycleStage;
  shouldShowVisual: boolean;
  hint?: string;
  suggestedPrompts: string[];
  memoryUpdate?: TutorMemoryUpdate;
  boardContent: LearningBoardData;
  scenes: VideoLessonScene[];
  model: string;
}

export interface TutorSubmissionEvaluationRequest {
  submission: string;
  language?: LearningLanguage;
  context: TutorContextSnapshot;
  completedStepsCount: number;
  totalStepsCount: number;
  quizAnswered: boolean;
  quizCorrect: boolean;
}

export class TutorApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'TUTOR_ERROR', status = 500) {
    super(message);
    this.name = 'TutorApiError';
    this.code = code;
    this.status = status;
  }
}

export interface TutorEvaluationRequest {
  context: TutorContextSnapshot;
  mode: TutorMode;
  learnerResponse?: string;
  questionPrompt?: string;
}

export interface TutorEvaluationResponse {
  feedback: string;
  isCorrect?: boolean;
  mistakeExplanation?: string;
  followUpExercise?: string;
  recommendedNextLessonId?: string;
}

export interface AiTutorServiceAdapter {
  readonly endpointBase: string;
  buildContextSnapshot: (args: {
    profile: LearnerProfile;
    learnerLevel: number;
    subSkill: SubSkill;
    lesson: Lesson;
    moduleTitle?: string;
    learnerNotes?: string;
    language?: LearningLanguage;
  }) => TutorContextSnapshot;
  checkStatus: () => Promise<TutorStatusInfo>;
  requestStudioGuidance: (request: TutorStudioRequest) => Promise<TutorStudioResponse>;
  evaluateSubmission: (
    request: TutorSubmissionEvaluationRequest
  ) => Promise<LessonEvaluationResult>;
  requestSpeechAudio: (
    text: string,
    voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr',
    language?: LearningLanguage,
    voiceTier?: 'lite' | 'studio'
  ) => Promise<{ audioBase64: string; mimeType: string; model: string }>;
  requestSceneImage: (params: {
    prompt: string;
    quality?: ImageQualityMode;
    providerPreference?: ImageProviderChoice;
    aspectRatio?: '16:9' | '4:3' | '1:1' | '9:16';
    useSearchGrounding?: boolean;
    sceneNumber?: number;
    totalScenes?: number;
    lessonTitle?: string;
    language?: LearningLanguage;
  }) => Promise<{
    dataUrl: string;
    model: string;
    provider?: 'gemini' | 'openai';
    caption?: string;
    cached?: boolean;
  }>;
  transcribeAudio: (params: {
    audioBase64: string;
    mimeType: string;
    language?: LearningLanguage;
  }) => Promise<{ transcript: string; model: string }>;
  requestTutorGuidance: (
    request: TutorEvaluationRequest
  ) => Promise<TutorEvaluationResponse>;
}

export const STUDIO_MODE_META: Record<
  StudioLearningMode,
  {
    label: string;
    shortDesc: string;
    suggestedPrompts: string[];
  }
> = {
  'introduce-lesson': {
    label: 'Lesson Guide',
    shortDesc: 'Personalized lesson introduction, mental model & first checkpoint',
    suggestedPrompts: [
      'Explain why this concept matters in real projects',
      'Show me a quick visual diagram of this idea',
      'Help me get started on the practice exercise',
    ],
  },
  're-explain-gap': {
    label: 'Clarify Gap',
    shortDesc: 'Targeted re-explanation addressing missed exercise concepts',
    suggestedPrompts: [
      'Give me a simpler everyday analogy',
      'Show side-by-side right vs wrong example',
      'Let me try the exercise again now',
    ],
  },
  'teach-me': {
    label: 'Teach Me',
    shortDesc: 'Structured lesson walkthrough with examples & comprehension check',
    suggestedPrompts: [
      'Walk me through this lesson step by step',
      'What mental model should I use first?',
      'Show how the core concept works in practice',
    ],
  },
  'explain-this': {
    label: 'Explain This',
    shortDesc: 'Plain-language analogies, visual diagrams & jargon breakdown',
    suggestedPrompts: [
      'Explain this concept in simple everyday words',
      'Give me a real-world analogy and visual diagram',
      'Compare common mistakes vs best practices',
    ],
  },
  'test-knowledge': {
    label: 'Test My Knowledge',
    shortDesc: 'Diagnostic questions one at a time with progressive hints',
    suggestedPrompts: [
      'Quiz me with one practical scenario question',
      'Ask a harder diagnostic question on this topic',
      'Give me a hint before I answer the lesson quiz',
    ],
  },
  'practice-with-me': {
    label: 'Practice With Me',
    shortDesc: 'Guided hands-on exercise coaching & draft review',
    suggestedPrompts: [
      'Guide me through Step 1 of this exercise',
      'Review my exercise draft and suggest one improvement',
      'Break the practical deliverable into small steps',
    ],
  },
  'coach-me': {
    label: 'Coach Me',
    shortDesc: 'Progress audit, knowledge-gap detection & next-step roadmap',
    suggestedPrompts: [
      'Audit my learning memory and suggest next steps',
      'Which weak areas should I review before the quest?',
      'Build a 20-minute study plan from my progress',
    ],
  },
};

export const TEACHING_CYCLE_STAGES: {
  id: TeachingCycleStage;
  step: number;
  label: string;
  detail: string;
}[] = [
  { id: 'understand', step: 1, label: 'Understand', detail: 'Grasp core concept clearly' },
  { id: 'explore', step: 2, label: 'Explore', detail: 'Study examples & diagrams' },
  { id: 'practice', step: 3, label: 'Practice', detail: 'Draft real exercise work' },
  { id: 'evaluate', step: 4, label: 'Evaluate', detail: 'Assess actual submission' },
  { id: 'improve', step: 5, label: 'Improve', detail: 'Fix gaps with guidance' },
  { id: 'apply', step: 6, label: 'Apply', detail: 'Ship practical challenge' },
  { id: 'reflect', step: 7, label: 'Reflect', detail: 'Summarize & plan next step' },
];

const VALID_CYCLE_STAGES = new Set<TeachingCycleStage>([
  'understand',
  'explore',
  'practice',
  'evaluate',
  'improve',
  'apply',
  'reflect',
]);

export function normalizeCycleStage(stage: unknown): TeachingCycleStage {
  if (stage === 'try') return 'practice';
  if (typeof stage === 'string' && VALID_CYCLE_STAGES.has(stage as TeachingCycleStage)) {
    return stage as TeachingCycleStage;
  }
  return 'understand';
}

export function buildTutorContextSnapshot({
  profile,
  learnerLevel,
  subSkill,
  lesson,
  moduleTitle,
  learnerNotes,
  language,
}: {
  profile: LearnerProfile;
  learnerLevel: number;
  subSkill: SubSkill;
  lesson: Lesson;
  moduleTitle?: string;
  learnerNotes?: string;
  language?: LearningLanguage;
}): TutorContextSnapshot {
  const lang = language ?? profile.preferredLanguage ?? 'en';
  const localizedSub = getLocalizedSubSkill(subSkill, lang);
  const preferredDifficulty: DifficultyLevel =
    profile.assessmentResult?.answers.experienceLevel ?? localizedSub.difficulty;
  const rawCategory = SKILL_CATEGORIES.find((c) => c.id === localizedSub.categoryId);
  const category = rawCategory ? getLocalizedCategory(rawCategory, lang) : undefined;
  const resolvedModuleTitle =
    moduleTitle ??
    getModulesForSubSkill(localizedSub.id, lang).find((m) => m.id === lesson.moduleId)?.title ??
    translateTriOrMulti(lang, {
      en: 'Active Module',
      ar: 'الوحدة الحالية',
      fr: 'Module Actif',
      es: 'Módulo Activo',
      de: 'Aktives Modul',
      tr: 'Aktif Modül',
    });

  return {
    learnerName: profile.displayName,
    learnerLevel,
    preferredDifficulty,
    categoryId: localizedSub.categoryId,
    categoryName: category?.name ?? localizedSub.categoryId,
    subSkillId: localizedSub.id,
    subSkillName: localizedSub.name,
    learningPathTitle: localizedSub.learningPathTitle,
    moduleTitle: resolvedModuleTitle,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    lessonObjectives: lesson.objectives,
    conceptSummary: lesson.conceptSummary,
    practicalExample: lesson.practicalExample,
    exerciseTitle: lesson.exercise.title,
    exercisePrompt: lesson.exercise.prompt,
    learnerNotes: learnerNotes?.trim() ? learnerNotes.trim().slice(0, 1500) : undefined,
    completedLessonIds: profile.completedLessonIds ?? [],
    completedQuestIds: profile.completedQuestIds,
    recentQuizScores: profile.lessonQuizScores ?? {},
  };
}

export function buildLessonCurriculumBoard(
  subSkill: SubSkill,
  lesson: Lesson,
  language: LearningLanguage = 'en'
): LearningBoardData {
  const localizedSub = getLocalizedSubSkill(subSkill, language);
  const cat = localizedSub.categoryId;
  const tag0 = localizedSub.tags[0] ?? localizedSub.name;
  const tag1 =
    localizedSub.tags[1] ??
    translateTriOrMulti(language, {
      en: 'Practice',
      ar: 'التطبيق',
      fr: 'Pratique',
      es: 'Práctica',
      de: 'Praxis',
      tr: 'Uygulama',
    });
  const tag2 =
    localizedSub.tags[2] ??
    translateTriOrMulti(language, {
      en: 'Verification',
      ar: 'التحقق',
      fr: 'Vérification',
      es: 'Verificación',
      de: 'Prüfung',
      tr: 'Doğrulama',
    });

  const lblInput = translateTriOrMulti(language, {
    en: 'Input / Label',
    ar: 'المدخلات / التعريف',
    fr: 'Entrée / Libellé',
    es: 'Entrada / Etiqueta',
    de: 'Eingabe / Label',
    tr: 'Girdi / Etiket',
  });
  const lblData = translateTriOrMulti(language, {
    en: 'Structured Data',
    ar: 'بيانات منظمة',
    fr: 'Données structurées',
    es: 'Datos estructurados',
    de: 'Strukturierte Daten',
    tr: 'Yapısal Veri',
  });
  const lblLogic = translateTriOrMulti(language, {
    en: 'Logic / State',
    ar: 'المنطق / الحالة',
    fr: 'Logique / État',
    es: 'Lógica / Estado',
    de: 'Logik / Zustand',
    tr: 'Mantık / Durum',
  });
  const lblCore = translateTriOrMulti(language, {
    en: 'Core Principle',
    ar: 'المبدأ الأساسي',
    fr: 'Principe clé',
    es: 'Principio clave',
    de: 'Kernprinzip',
    tr: 'Temel İlke',
  });
  const lblMech = translateTriOrMulti(language, {
    en: 'Live Mechanism',
    ar: 'آلية التطبيق',
    fr: 'Mécanisme concret',
    es: 'Mecanismo real',
    de: 'Praxis-Mechanismus',
    tr: 'Uygulama Mekanizması',
  });
  const lblVerified = translateTriOrMulti(language, {
    en: 'Verified Output',
    ar: 'المخرج المعتمد',
    fr: 'Résultat vérifié',
    es: 'Resultado verificado',
    de: 'Geprüftes Ergebnis',
    tr: 'Doğrulanmış Çıktı',
  });
  const lblExamplePrefix = translateTriOrMulti(language, {
    en: 'Practical Example:',
    ar: 'مثال عملي:',
    fr: 'Exemple pratique :',
    es: 'Ejemplo práctico:',
    de: 'Praxisbeispiel:',
    tr: 'Uygulamalı Örnek:',
  });

  const baseAnalogy: LearningBoardAnalogyBlock[] =
    cat === 'programming-software'
      ? [
          { badge: '"Text"', label: tag0, sublabel: lblInput, accent: 'cyan' },
          { badge: '42', label: tag1, sublabel: lblData, accent: 'amber' },
          { badge: 'true', label: tag2, sublabel: lblLogic, accent: 'purple' },
        ]
      : [
          {
            badge: '01',
            label: lesson.objectives[0]?.split(' ').slice(0, 3).join(' ') || tag0,
            sublabel: lblCore,
            accent: 'cyan',
          },
          { badge: '02', label: tag1, sublabel: lblMech, accent: 'amber' },
          {
            badge: '03',
            label: lesson.exercise.title.split(' ').slice(0, 3).join(' ') || tag2,
            sublabel: lblVerified,
            accent: 'purple',
          },
        ];

  if (cat === 'data-analytics' || cat === 'finance-business') {
    const chartTitleSuffix = translateTriOrMulti(language, {
      en: 'Progression Impact',
      ar: 'أثر التدرّج في الإتقان',
      fr: 'Impact de progression',
      es: 'Impacto de progreso',
      de: 'Fortschrittswirkung',
      tr: 'İlerleme Etkisi',
    });
    const pieTitleSuffix = translateTriOrMulti(language, {
      en: 'Focus Allocation',
      ar: 'توزيع محاور التركيز',
      fr: 'Répartition du focus',
      es: 'Distribución del enfoque',
      de: 'Fokusverteilung',
      tr: 'Odak Dağılımı',
    });
    return {
      title: lesson.title,
      type: 'chart',
      summary: lesson.conceptSummary,
      inShort: lesson.objectives[0] ?? lesson.conceptSummary,
      keywords: localizedSub.tags.slice(0, 4),
      shouldShowVisual: true,
      analogyBlocks: baseAnalogy,
      chartData: {
        title: `${lesson.title} · ${chartTitleSuffix}`,
        unit: '%',
        showTrendLine: true,
        items: [
          {
            label: translateTriOrMulti(language, {
              en: 'Baseline',
              ar: 'البداية',
              fr: 'Base',
              es: 'Base',
              de: 'Basis',
              tr: 'Başlangıç',
            }),
            value: 32,
          },
          { label: tag0, value: 58 },
          { label: tag1, value: 79 },
          {
            label: translateTriOrMulti(language, {
              en: 'Mastery',
              ar: 'الإتقان',
              fr: 'Maîtrise',
              es: 'Dominio',
              de: 'Meisterschaft',
              tr: 'Ustalık',
            }),
            value: 94,
            highlight: true,
          },
        ],
      },
      pieData: {
        title: `${localizedSub.name} · ${pieTitleSuffix}`,
        slices: [
          { label: tag0, value: 40, detail: lesson.objectives[0] },
          { label: tag1, value: 35, detail: lesson.practicalExample },
          { label: tag2, value: 25, detail: lesson.exercise.title },
        ],
      },
      keyTakeaways: [...lesson.objectives, `${lblExamplePrefix} ${lesson.practicalExample}`],
    };
  }

  if (cat === 'programming-software' || cat === 'cybersecurity') {
    const starterCode =
      cat === 'cybersecurity'
        ? [
            `// ${lesson.title}`,
            `const policy = {`,
            `  focus: "${tag0}",`,
            `  verify: "${tag1}",`,
            `  enforceLeastPrivilege: true,`,
            `};`,
          ].join('\n')
        : [
            `// ${lesson.title}`,
            `let topic: string = "${tag0}";`,
            `let step: number = ${lesson.order};`,
            `let isReady: boolean = true;`,
          ].join('\n');

    return {
      title: lesson.title,
      type: 'analogy',
      summary: lesson.conceptSummary,
      inShort: lesson.objectives[0] ?? lesson.conceptSummary,
      keywords: localizedSub.tags.slice(0, 4),
      shouldShowVisual: true,
      analogyBlocks: baseAnalogy,
      codeExample: {
        language: 'typescript',
        title: 'index.ts',
        code: starterCode,
        caption: lesson.objectives[0],
      },
      diagramNodes: [
        { label: lblInput, role: lesson.objectives[0] ?? lblCore },
        { label: lblLogic, role: lesson.practicalExample },
        { label: lblMech, role: lesson.exercise.title },
        { label: lblVerified, role: tag2 },
      ],
      keyTakeaways: [...lesson.objectives, `${lblExamplePrefix} ${lesson.practicalExample}`],
    };
  }

  return {
    title: lesson.title,
    type: 'concept_map',
    summary: lesson.conceptSummary,
    inShort: lesson.objectives[0] ?? lesson.conceptSummary,
    keywords: localizedSub.tags.slice(0, 4),
    shouldShowVisual: true,
    analogyBlocks: baseAnalogy,
    conceptMap: {
      center: lesson.title,
      branches: [
        { label: tag0, detail: lesson.objectives[0] ?? lesson.conceptSummary },
        { label: tag1, detail: lesson.practicalExample },
        { label: tag2, detail: lesson.exercise.deliverableSteps[0] ?? lesson.exercise.title },
        {
          label: lblVerified,
          detail: lesson.objectives[lesson.objectives.length - 1] ?? lesson.exercise.prompt,
        },
      ],
    },
    diagramNodes: [
      {
        label: translateTriOrMulti(language, {
          en: 'Understand',
          ar: 'الفهم',
          fr: 'Comprendre',
          es: 'Comprender',
          de: 'Verstehen',
          tr: 'Anla',
        }),
        role: lesson.objectives[0] ?? lblCore,
      },
      {
        label: translateTriOrMulti(language, {
          en: 'Explore',
          ar: 'الاستكشاف',
          fr: 'Explorer',
          es: 'Explorar',
          de: 'Erkunden',
          tr: 'Keşfet',
        }),
        role: lesson.practicalExample,
      },
      {
        label: translateTriOrMulti(language, {
          en: 'Practice',
          ar: 'التطبيق',
          fr: 'Pratiquer',
          es: 'Practicar',
          de: 'Üben',
          tr: 'Uygula',
        }),
        role: lesson.exercise.title,
      },
      {
        label: translateTriOrMulti(language, {
          en: 'Evaluate',
          ar: 'التقييم',
          fr: 'Évaluer',
          es: 'Evaluar',
          de: 'Bewerten',
          tr: 'Değerlendir',
        }),
        role: lblVerified,
      },
    ],
    keyTakeaways: [...lesson.objectives, `${lblExamplePrefix} ${lesson.practicalExample}`],
  };
}

export function buildLessonDefaultScenes(
  subSkill: SubSkill,
  lesson: Lesson,
  language: LearningLanguage = 'en'
): VideoLessonScene[] {
  const localizedSub = getLocalizedSubSkill(subSkill, language);
  const cat = localizedSub.categoryId;
  const tag0 = localizedSub.tags[0] ?? localizedSub.name;
  const tag1 =
    localizedSub.tags[1] ??
    translateTriOrMulti(language, {
      en: 'Structure',
      ar: 'البنية',
      fr: 'Structure',
      es: 'Estructura',
      de: 'Struktur',
      tr: 'Yapı',
    });
  const tag2 =
    localizedSub.tags[2] ??
    translateTriOrMulti(language, {
      en: 'Practice',
      ar: 'التطبيق',
      fr: 'Pratique',
      es: 'Práctica',
      de: 'Praxis',
      tr: 'Uygulama',
    });

  const scene3Kind =
    cat === 'data-analytics' || cat === 'finance-business'
      ? ('chart' as const)
      : ('comparison' as const);

  const badgeInput = translateTriOrMulti(language, {
    en: 'Input',
    ar: 'المدخل',
    fr: 'Entrée',
    es: 'Entrada',
    de: 'Eingabe',
    tr: 'Girdi',
  });
  const badgeCore = translateTriOrMulti(language, {
    en: 'Core',
    ar: 'الأساس',
    fr: 'Cœur',
    es: 'Núcleo',
    de: 'Kern',
    tr: 'Öz',
  });
  const badgeResult = translateTriOrMulti(language, {
    en: 'Result',
    ar: 'النتيجة',
    fr: 'Résultat',
    es: 'Resultado',
    de: 'Ergebnis',
    tr: 'Sonuç',
  });

  return [
    {
      id: `${lesson.id}-scene-1`,
      title: translateTriOrMulti(language, {
        en: `1. Foundations: ${lesson.title}`,
        ar: `١. الأساس الذهني: ${lesson.title}`,
        fr: `1. Fondations : ${lesson.title}`,
        es: `1. Fundamentos: ${lesson.title}`,
        de: `1. Grundlagen: ${lesson.title}`,
        tr: `1. Temeller: ${lesson.title}`,
      }),
      narration: lesson.conceptSummary,
      visualKind: 'nano_image',
      imagePrompt: `Clean educational presentation slide explaining "${lesson.title}" (${localizedSub.name}) in ${language === 'ar' ? 'Arabic RTL layout' : 'clear structured layout'} showing core mental model blocks and relationships.`,
      keyword: tag0,
      takeaway: lesson.objectives[0] ?? lesson.conceptSummary,
      accentColor: 'purple',
      highlights: lesson.objectives.slice(0, 3),
      analogyBlocks: [
        { badge: badgeInput, label: tag0, sublabel: lesson.objectives[0]?.slice(0, 26), accent: 'cyan' },
        { badge: badgeCore, label: tag1, sublabel: lesson.objectives[1]?.slice(0, 26), accent: 'amber' },
        { badge: badgeResult, label: tag2, sublabel: lesson.exercise.title.slice(0, 26), accent: 'purple' },
      ],
    },
    {
      id: `${lesson.id}-scene-2`,
      title: translateTriOrMulti(language, {
        en: `2. Step-by-Step Mechanics: ${tag0}`,
        ar: `٢. آلية العمل خطوة بخطوة: ${tag0}`,
        fr: `2. Mécanisme pas à pas : ${tag0}`,
        es: `2. Mecánica paso a paso: ${tag0}`,
        de: `2. Schritt-für-Schritt-Ablauf: ${tag0}`,
        tr: `2. Adım Adım Mekanik: ${tag0}`,
      }),
      narration:
        lesson.objectives.slice(0, 2).join('. ') ||
        `${lesson.conceptSummary} ${lesson.exercise.deliverableSteps.join('. ')}`,
      visualKind: 'diagram',
      imagePrompt: `Structured educational flow diagram breaking ${tag0} and ${tag1} into three sequential steps with labeled stages.`,
      keyword: tag1,
      takeaway: lesson.objectives[1] ?? lesson.objectives[0] ?? lesson.title,
      accentColor: 'cyan',
      highlights: lesson.exercise.deliverableSteps.slice(0, 3),
    },
    {
      id: `${lesson.id}-scene-3`,
      title: translateTriOrMulti(language, {
        en: `3. Visual Architecture & Comparison`,
        ar: `٣. المقارنة والبنية التطبيقية`,
        fr: `3. Architecture & Comparaison`,
        es: `3. Arquitectura y Comparación`,
        de: `3. Architektur & Vergleich`,
        tr: `3. Görsel Yapı ve Karşılaştırma`,
      }),
      narration: translateTriOrMulti(language, {
        en: `Let us compare effective ${tag1} practice against common beginner mistakes. Focus on keeping every step explicit, measurable, and easy to verify before moving to ${tag2}.`,
        ar: `لنُقارن الآن بين التطبيق الصحيح لمهارة ${tag1} وبين الأخطاء الشائعة للمبتدئين. ركّز على وضوح الخطوات وسهولة التحقق قبل الانتقال إلى مرحلة ${tag2}.`,
        fr: `Comparons la bonne pratique de ${tag1} aux erreurs courantes. Gardez chaque étape claire et vérifiable avant ${tag2}.`,
        es: `Comparemos la práctica efectiva de ${tag1} frente a errores comunes. Mantén cada paso claro antes de avanzar a ${tag2}.`,
        de: `Vergleichen wir saubere Praxis bei ${tag1} mit typischen Anfängerfehlern. Halte jeden Schritt vor ${tag2} klar prüfbar.`,
        tr: `${tag1} için doğru yaklaşımı yaygın hatalarla karşılaştıralım. ${tag2} aşamasına geçmeden her adımı net tutun.`,
      }),
      visualKind: scene3Kind,
      imagePrompt: `Clear visual comparison slide contrasting structured best-practice workflow vs ad-hoc mistakes for "${lesson.title}".`,
      keyword: tag1,
      takeaway: lesson.objectives[2] ?? lesson.objectives[0] ?? lesson.title,
      accentColor: 'amber',
      highlights: lesson.objectives.slice(0, 3),
    },
    {
      id: `${lesson.id}-scene-4`,
      title: translateTriOrMulti(language, {
        en: '4. Real-World Applied Walkthrough',
        ar: '٤. التطبيق العملي والمثال التوضيحي',
        fr: '4. Mise en Pratique Réelle',
        es: '4. Caso Práctico Aplicado',
        de: '4. Praxisbeispiel Schritt für Schritt',
        tr: '4. Gerçek Dünya Uygulama Örneği',
      }),
      narration: lesson.practicalExample,
      visualKind: cat === 'finance-business' || cat === 'data-analytics' ? 'pie' : 'example',
      imagePrompt: `Practical real-world visual scenario illustrating "${lesson.practicalExample.slice(0, 180)}" with highlighted outcomes.`,
      keyword: tag2,
      takeaway: lesson.exercise.title,
      accentColor: 'lime',
      highlights: lesson.exercise.deliverableSteps.slice(0, 3),
    },
    {
      id: `${lesson.id}-scene-5`,
      title: translateTriOrMulti(language, {
        en: '5. Mastery Check & Ready to Practice',
        ar: '٥. خلاصة الإتقان والاستعداد للتطبيق',
        fr: '5. Synthèse & Prêt pour la Pratique',
        es: '5. Resumen y Listo para Practicar',
        de: '5. Zusammenfassung & Praxis-Start',
        tr: '5. Ustalık Özeti ve Pratiğe Geçiş',
      }),
      narration: translateTriOrMulti(language, {
        en: `To lock in ${lesson.title}, review the three key rules you just learned, double-check edge cases in ${tag2}, and launch your guided practice exercise: ${lesson.exercise.title}.`,
        ar: `لتثبيت فهمك في ${lesson.title}، راجع القواعد الأساسية التي تعلمتها، وتحقق من نقاط ${tag2}، ثم انتقل الآن لحل التمرين التطبيقي: ${lesson.exercise.title}.`,
        fr: `Pour ancrer ${lesson.title}, révisez les points clés de ${tag2} puis lancez votre exercice guidé : ${lesson.exercise.title}.`,
        es: `Para consolidar ${lesson.title}, repasa las claves de ${tag2} y pasa al ejercicio práctico: ${lesson.exercise.title}.`,
        de: `Um ${lesson.title} zu festigen, prüfe die Kernpunkte von ${tag2} und starte jetzt die Übung: ${lesson.exercise.title}.`,
        tr: `${lesson.title} dersini pekiştirmek için ${tag2} kurallarını gözden geçirin ve uygulamalı alıştırmaya başlayın: ${lesson.exercise.title}.`,
      }),
      visualKind: 'nano_image',
      imagePrompt: `Clean mastery summary infographic recapping ${tag0}, ${tag1}, and ${tag2} leading into practical exercise execution.`,
      keyword: lesson.exercise.title,
      takeaway: lesson.exercise.prompt,
      accentColor: 'purple',
      highlights: lesson.exercise.deliverableSteps.slice(0, 3),
    },
  ];
}

export function deriveLearningMemorySummary(
  profile: LearnerProfile,
  subSkill: SubSkill,
  language?: LearningLanguage
): LearningMemoryState {
  const lang = language ?? profile.preferredLanguage ?? 'en';
  const localizedSub = getLocalizedSubSkill(subSkill, lang);
  const stored = profile.learningMemory;
  const lessons = getAllLessonsForSubSkill(localizedSub.id, lang);
  const completedSet = new Set(profile.completedLessonIds ?? []);
  const quizScores = profile.lessonQuizScores ?? {};

  const inferredUnderstood = lessons
    .filter((l) => completedSet.has(l.id) && (quizScores[l.id] === undefined || quizScores[l.id] >= 80))
    .map((l) => l.title);

  const inferredReview = lessons
    .filter((l) => quizScores[l.id] !== undefined && quizScores[l.id] < 80)
    .map((l) => l.title);

  const nextIncomplete = lessons.find((l) => !completedSet.has(l.id));
  const defaultGoal =
    profile.assessmentResult?.answers.careerGoal === 'freelance'
      ? translateTriOrMulti(lang, {
          en: `Ship verifiable ${localizedSub.name} client deliverables`,
          ar: `إنجاز مشاريع عملية قابلة للتوثيق في ${localizedSub.name}`,
          fr: `Livrer des projets concrets en ${localizedSub.name}`,
          es: `Entregar proyectos verificables en ${localizedSub.name}`,
          de: `Nachweisbare Praxisprojekte in ${localizedSub.name} umsetzen`,
          tr: `${localizedSub.name} alanında doğrulanabilir çıktılar üret`,
        })
      : profile.assessmentResult?.answers.careerGoal === 'startup'
        ? translateTriOrMulti(lang, {
            en: `Apply ${localizedSub.name} in an MVP sprint`,
            ar: `تطبيق ${localizedSub.name} في بناء منتج عملي سريع`,
            fr: `Appliquer ${localizedSub.name} dans un sprint MVP`,
            es: `Aplicar ${localizedSub.name} en un proyecto MVP`,
            de: `${localizedSub.name} in einem MVP-Sprint anwenden`,
            tr: `${localizedSub.name} becerisini bir MVP projesinde uygula`,
          })
        : translateTriOrMulti(lang, {
            en: `Master ${localizedSub.learningPathTitle}`,
            ar: `إتقان مسار ${localizedSub.learningPathTitle}`,
            fr: `Maîtriser ${localizedSub.learningPathTitle}`,
            es: `Dominar ${localizedSub.learningPathTitle}`,
            de: `${localizedSub.learningPathTitle} meistern`,
            tr: `${localizedSub.learningPathTitle} yolunda ustalaş`,
          });

  const understoodTopics = Array.from(
    new Set([...(stored?.understoodTopics ?? []), ...inferredUnderstood])
  ).slice(0, 10);

  const needsReviewTopics = Array.from(
    new Set(
      [...(stored?.needsReviewTopics ?? []), ...inferredReview].filter(
        (t) => !stored?.understoodTopics?.includes(t)
      )
    )
  ).slice(0, 10);

  const learningGoals =
    stored?.learningGoals && stored.learningGoals.length > 0
      ? stored.learningGoals
      : [defaultGoal];

  const recommendedNextStep =
    stored?.recommendedNextStep ??
    (nextIncomplete
      ? translateTriOrMulti(lang, {
          en: `Complete Lesson ${nextIncomplete.order}: ${nextIncomplete.title}`,
          ar: `أكمل الدرس ${nextIncomplete.order}: ${nextIncomplete.title}`,
          fr: `Terminer la leçon ${nextIncomplete.order} : ${nextIncomplete.title}`,
          es: `Completar lección ${nextIncomplete.order}: ${nextIncomplete.title}`,
          de: `Lektion ${nextIncomplete.order} abschließen: ${nextIncomplete.title}`,
          tr: `Ders ${nextIncomplete.order}'i tamamla: ${nextIncomplete.title}`,
        })
      : translateTriOrMulti(lang, {
          en: `Launch a real-world ${localizedSub.name} quest in Portfolio`,
          ar: `ابدأ مهمة تطبيقية في ${localizedSub.name} وأضفها لمعرض أعمالك`,
          fr: `Lancer une quête pratique en ${localizedSub.name}`,
          es: `Inicia una misión práctica de ${localizedSub.name}`,
          de: `Starte eine Praxis-Quest für ${localizedSub.name}`,
          tr: `${localizedSub.name} için uygulamalı bir görev başlat`,
        }));

  return {
    understoodTopics,
    needsReviewTopics,
    learningGoals,
    recommendedNextStep,
    lastCoachSummary: stored?.lastCoachSummary,
    updatedAt: stored?.updatedAt,
  };
}

const LEGACY_MODE_MAP: Record<TutorMode, StudioLearningMode> = {
  'teach-concept': 'teach-me',
  'step-by-step': 'practice-with-me',
  'generate-example': 'explain-this',
  'evaluate-answer': 'test-knowledge',
  'recommend-next': 'coach-me',
};

export const aiTutorService: AiTutorServiceAdapter = {
  endpointBase: '/api/tutor',
  buildContextSnapshot: buildTutorContextSnapshot,

  async checkStatus(): Promise<TutorStatusInfo> {
    const res = await fetch('/api/tutor/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { available: false, model: 'gemini-4-hydrogen' };
    }
    const data = (await res.json()) as Partial<TutorStatusInfo>;
    return {
      available: Boolean(data.available),
      model: typeof data.model === 'string' ? data.model : 'gemini-4-hydrogen',
      ttsModel: typeof data.ttsModel === 'string' ? data.ttsModel : undefined,
      imageProviders:
        data.imageProviders && typeof data.imageProviders === 'object'
          ? {
              gemini: Boolean((data.imageProviders as { gemini?: boolean }).gemini),
              openai: Boolean((data.imageProviders as { openai?: boolean }).openai),
            }
          : undefined,
    };
  },

  async requestStudioGuidance(request: TutorStudioRequest): Promise<TutorStudioResponse> {
    const res = await fetch('/api/tutor/respond', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify(request),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const errorMsg =
        typeof data.error === 'string'
          ? data.error
          : 'Unable to reach AI Mentor backend right now.';
      const errorCode = typeof data.code === 'string' ? data.code : 'UPSTREAM_ERROR';
      throw new TutorApiError(errorMsg, errorCode, res.status);
    }

    const boardRaw = (data.boardContent ?? {}) as Partial<LearningBoardData>;
    const shouldShowVisual =
      typeof data.shouldShowVisual === 'boolean' ? data.shouldShowVisual : true;

    const rawScenes =
      Array.isArray(data.scenes) && data.scenes.length > 0
        ? data.scenes
        : Array.isArray(boardRaw.scenes)
          ? boardRaw.scenes
          : [];
    const parsedScenes: VideoLessonScene[] = rawScenes
      .filter((s): s is VideoLessonScene => Boolean(s) && typeof s === 'object')
      .map((s, idx) => ({
        id: typeof s.id === 'string' && s.id.trim() ? s.id : `scene-${idx + 1}`,
        title: typeof s.title === 'string' ? s.title : `Scene ${idx + 1}`,
        narration: typeof s.narration === 'string' ? s.narration : '',
        visualKind:
          s.visualKind === 'nano_image' ||
          s.visualKind === 'diagram' ||
          s.visualKind === 'chart' ||
          s.visualKind === 'pie' ||
          s.visualKind === 'example' ||
          s.visualKind === 'comparison'
            ? s.visualKind
            : idx === 0
              ? 'nano_image'
              : 'diagram',
        imagePrompt: typeof s.imagePrompt === 'string' ? s.imagePrompt : undefined,
        keyword: typeof s.keyword === 'string' ? s.keyword : '',
        takeaway: typeof s.takeaway === 'string' ? s.takeaway : '',
        accentColor:
          s.accentColor === 'purple' ||
          s.accentColor === 'cyan' ||
          s.accentColor === 'lime' ||
          s.accentColor === 'amber'
            ? s.accentColor
            : 'purple',
        highlights: Array.isArray(s.highlights)
          ? s.highlights.filter((h): h is string => typeof h === 'string').slice(0, 4)
          : undefined,
        analogyBlocks: Array.isArray(s.analogyBlocks) ? s.analogyBlocks.slice(0, 4) : undefined,
      }))
      .filter((s) => s.narration.trim().length > 0);

    return {
      reply: typeof data.reply === 'string' ? data.reply : '',
      cycleStage: normalizeCycleStage(data.cycleStage),
      shouldShowVisual,
      hint: typeof data.hint === 'string' && data.hint.trim() ? data.hint.trim() : undefined,
      suggestedPrompts: Array.isArray(data.suggestedPrompts)
        ? data.suggestedPrompts.filter((p): p is string => typeof p === 'string').slice(0, 4)
        : STUDIO_MODE_META[request.mode].suggestedPrompts,
      memoryUpdate:
        data.memoryUpdate && typeof data.memoryUpdate === 'object'
          ? (data.memoryUpdate as TutorMemoryUpdate)
          : undefined,
      scenes: parsedScenes,
      boardContent: {
        title: typeof boardRaw.title === 'string' ? boardRaw.title : request.context.lessonTitle,
        type: typeof boardRaw.type === 'string' ? boardRaw.type : 'concept',
        summary: typeof boardRaw.summary === 'string' ? boardRaw.summary : '',
        inShort: typeof boardRaw.inShort === 'string' ? boardRaw.inShort : undefined,
        keywords: Array.isArray(boardRaw.keywords)
          ? boardRaw.keywords.filter((k): k is string => typeof k === 'string').slice(0, 6)
          : undefined,
        shouldShowVisual,
        scenes: parsedScenes,
        steps: Array.isArray(boardRaw.steps) ? boardRaw.steps : undefined,
        diagramNodes: Array.isArray(boardRaw.diagramNodes) ? boardRaw.diagramNodes : undefined,
        timeline: Array.isArray(boardRaw.timeline) ? boardRaw.timeline : undefined,
        decisionFlow: boardRaw.decisionFlow,
        conceptMap: boardRaw.conceptMap,
        architectureLayers: Array.isArray(boardRaw.architectureLayers)
          ? boardRaw.architectureLayers
          : undefined,
        chartData: boardRaw.chartData,
        pieData: boardRaw.pieData,
        analogyBlocks: Array.isArray(boardRaw.analogyBlocks) ? boardRaw.analogyBlocks : undefined,
        comparison: boardRaw.comparison,
        codeExample: boardRaw.codeExample,
        keyTakeaways: Array.isArray(boardRaw.keyTakeaways) ? boardRaw.keyTakeaways : undefined,
      },
      model: typeof data.model === 'string' ? data.model : 'gemini-4-hydrogen',
    };
  },

  async evaluateSubmission(
    request: TutorSubmissionEvaluationRequest
  ): Promise<LessonEvaluationResult> {
    const res = await fetch('/api/tutor/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify(request),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const errorMsg =
        typeof data.error === 'string'
          ? data.error
          : 'Unable to evaluate your exercise submission right now.';
      const errorCode = typeof data.code === 'string' ? data.code : 'EVALUATION_ERROR';
      throw new TutorApiError(errorMsg, errorCode, res.status);
    }

    return {
      score: typeof data.score === 'number' ? Math.max(0, Math.min(100, data.score)) : 0,
      passed: Boolean(data.passed),
      cycleStage: normalizeCycleStage(data.cycleStage),
      summary: typeof data.summary === 'string' ? data.summary : '',
      strengths: Array.isArray(data.strengths)
        ? data.strengths.filter((s): s is string => typeof s === 'string')
        : [],
      mistakes: Array.isArray(data.mistakes)
        ? data.mistakes.filter((m): m is string => typeof m === 'string')
        : [],
      improvementGuidance:
        typeof data.improvementGuidance === 'string' ? data.improvementGuidance : '',
      applyChallenge: typeof data.applyChallenge === 'string' ? data.applyChallenge : '',
      nextRecommendation:
        typeof data.nextRecommendation === 'string' ? data.nextRecommendation : '',
      model: typeof data.model === 'string' ? data.model : undefined,
      evaluatedAt:
        typeof data.evaluatedAt === 'string' ? data.evaluatedAt : new Date().toISOString(),
    };
  },

  async requestSpeechAudio(
    text: string,
    voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' = 'Kore',
    language: LearningLanguage = 'en',
    voiceTier: 'lite' | 'studio' = 'lite'
  ) {
    const res = await fetch('/api/tutor/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify({
        text: text.slice(0, 1800),
        voiceName,
        language,
        voiceTier,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.audioBase64 !== 'string') {
      const errorMsg =
        typeof data.error === 'string' ? data.error : 'Voice synthesis unavailable.';
      const errorCode = typeof data.code === 'string' ? data.code : 'TTS_ERROR';
      throw new TutorApiError(errorMsg, errorCode, res.status);
    }

    return {
      audioBase64: data.audioBase64,
      mimeType: typeof data.mimeType === 'string' ? data.mimeType : 'audio/wav',
      model: typeof data.model === 'string' ? data.model : 'gemini-3.8-flash-lite-tts',
    };
  },

  async requestSceneImage({
    prompt,
    quality = 'lite',
    providerPreference = 'auto',
    aspectRatio = '16:9',
    useSearchGrounding = false,
    sceneNumber,
    totalScenes,
    lessonTitle,
    language,
  }) {
    const res = await fetch('/api/tutor/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify({
        prompt,
        quality,
        providerPreference,
        aspectRatio,
        useSearchGrounding,
        sceneNumber,
        totalScenes,
        lessonTitle,
        language,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.dataUrl !== 'string') {
      const errorMsg =
        typeof data.error === 'string' ? data.error : 'AI illustration unavailable.';
      const errorCode = typeof data.code === 'string' ? data.code : 'IMAGE_GEN_ERROR';
      throw new TutorApiError(errorMsg, errorCode, res.status);
    }

    return {
      dataUrl: data.dataUrl,
      model: typeof data.model === 'string' ? data.model : 'gemini-3.1-flash-lite-image',
      provider: data.provider === 'openai' ? 'openai' : 'gemini',
      caption: typeof data.caption === 'string' ? data.caption : undefined,
      cached: Boolean(data.cached),
    };
  },

  async transcribeAudio({ audioBase64, mimeType, language = 'en' }) {
    const res = await fetch('/api/tutor/transcribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify({ audioBase64, mimeType, language }),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.transcript !== 'string') {
      const errorMsg =
        typeof data.error === 'string' ? data.error : 'Unable to transcribe audio.';
      const errorCode = typeof data.code === 'string' ? data.code : 'TRANSCRIBE_ERROR';
      throw new TutorApiError(errorMsg, errorCode, res.status);
    }

    return {
      transcript: data.transcript,
      model: typeof data.model === 'string' ? data.model : 'gemini-3.5-transcribe',
    };
  },

  async requestTutorGuidance(
    request: TutorEvaluationRequest
  ): Promise<TutorEvaluationResponse> {
    const prompt = [
      request.questionPrompt ? `Question/Prompt: ${request.questionPrompt}` : '',
      request.learnerResponse ? `Learner response: ${request.learnerResponse}` : '',
      !request.questionPrompt && !request.learnerResponse
        ? `Guide me on ${request.context.lessonTitle}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    const studioRes = await this.requestStudioGuidance({
      mode: LEGACY_MODE_MAP[request.mode] ?? 'teach-me',
      message: prompt,
      context: request.context,
    });

    return {
      feedback: studioRes.reply,
      followUpExercise: studioRes.hint,
    };
  },
};
