import { SKILL_CATEGORIES } from '../data/catalog';
import { getAllLessonsForSubSkill, getModulesForSubSkill } from '../data/taxonomy';
import type {
  DifficultyLevel,
  LearnerProfile,
  LearningBoardData,
  LearningLanguage,
  LearningMemoryState,
  Lesson,
  LessonEvaluationResult,
  SkillCategoryId,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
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
  }) => TutorContextSnapshot;
  checkStatus: () => Promise<TutorStatusInfo>;
  requestStudioGuidance: (request: TutorStudioRequest) => Promise<TutorStudioResponse>;
  evaluateSubmission: (
    request: TutorSubmissionEvaluationRequest
  ) => Promise<LessonEvaluationResult>;
  requestSpeechAudio: (
    text: string,
    voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr',
    language?: LearningLanguage
  ) => Promise<{ audioBase64: string; mimeType: string; model: string }>;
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
}: {
  profile: LearnerProfile;
  learnerLevel: number;
  subSkill: SubSkill;
  lesson: Lesson;
  moduleTitle?: string;
  learnerNotes?: string;
}): TutorContextSnapshot {
  const preferredDifficulty: DifficultyLevel =
    profile.assessmentResult?.answers.experienceLevel ?? subSkill.difficulty;
  const category = SKILL_CATEGORIES.find((c) => c.id === subSkill.categoryId);
  const resolvedModuleTitle =
    moduleTitle ??
    getModulesForSubSkill(subSkill.id).find((m) => m.id === lesson.moduleId)?.title ??
    'Active Module';

  return {
    learnerName: profile.displayName,
    learnerLevel,
    preferredDifficulty,
    categoryId: subSkill.categoryId,
    categoryName: category?.name ?? subSkill.categoryId,
    subSkillId: subSkill.id,
    subSkillName: subSkill.name,
    learningPathTitle: subSkill.learningPathTitle,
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
  lesson: Lesson
): LearningBoardData {
  return {
    title: lesson.title,
    type: 'workflow',
    summary: lesson.conceptSummary,
    inShort: lesson.objectives[0] ?? lesson.conceptSummary,
    keywords: subSkill.tags.slice(0, 4),
    shouldShowVisual: true,
    diagramNodes: [
      { label: 'Understand', role: lesson.objectives[0] ?? 'Core Principle' },
      { label: 'Explore', role: lesson.practicalExample },
      { label: 'Practice', role: lesson.exercise.title },
      { label: 'Evaluate', role: 'Submit Draft for AI Feedback' },
    ],
    steps: lesson.exercise.deliverableSteps.map((detail, idx) => ({
      step: `0${idx + 1}`,
      title: `Exercise Checkpoint ${idx + 1}`,
      detail,
    })),
    keyTakeaways: [
      ...lesson.objectives,
      `Practical Example: ${lesson.practicalExample}`,
    ],
  };
}

export function deriveLearningMemorySummary(
  profile: LearnerProfile,
  subSkill: SubSkill
): LearningMemoryState {
  const stored = profile.learningMemory;
  const lessons = getAllLessonsForSubSkill(subSkill.id);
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
      ? `Ship verifiable ${subSkill.name} client deliverables`
      : profile.assessmentResult?.answers.careerGoal === 'startup'
        ? `Apply ${subSkill.name} in an MVP sprint`
        : `Master ${subSkill.learningPathTitle}`;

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
      ? `Complete Lesson ${nextIncomplete.order}: ${nextIncomplete.title}`
      : `Launch a real-world ${subSkill.name} quest in Portfolio`);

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
      boardContent: {
        title: typeof boardRaw.title === 'string' ? boardRaw.title : request.context.lessonTitle,
        type: typeof boardRaw.type === 'string' ? boardRaw.type : 'concept',
        summary: typeof boardRaw.summary === 'string' ? boardRaw.summary : '',
        inShort: typeof boardRaw.inShort === 'string' ? boardRaw.inShort : undefined,
        keywords: Array.isArray(boardRaw.keywords)
          ? boardRaw.keywords.filter((k): k is string => typeof k === 'string').slice(0, 6)
          : undefined,
        shouldShowVisual,
        steps: Array.isArray(boardRaw.steps) ? boardRaw.steps : undefined,
        diagramNodes: Array.isArray(boardRaw.diagramNodes) ? boardRaw.diagramNodes : undefined,
        timeline: Array.isArray(boardRaw.timeline) ? boardRaw.timeline : undefined,
        decisionFlow: boardRaw.decisionFlow,
        conceptMap: boardRaw.conceptMap,
        architectureLayers: Array.isArray(boardRaw.architectureLayers)
          ? boardRaw.architectureLayers
          : undefined,
        chartData: boardRaw.chartData,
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
    language: LearningLanguage = 'en'
  ) {
    const res = await fetch('/api/tutor/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'SkillQuest',
      },
      body: JSON.stringify({ text: text.slice(0, 1800), voiceName, language }),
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
