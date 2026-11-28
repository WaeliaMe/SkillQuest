import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  GitBranch,
  GitFork,
  HelpCircle,
  Image as ImageIcon,
  Languages,
  Lightbulb,
  Lock,
  MessageCircleQuestion,
  Mic,
  MicOff,
  Network,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import {
  aiTutorService,
  buildLessonCurriculumBoard,
  buildTutorContextSnapshot,
  TutorApiError,
  TutorStatusInfo,
} from '../../services/aiTutorService';
import {
  computeProgressiveRevealState,
  extractSpokenSentencePlan,
  getBoardVisualSteps,
  isSpeechRecognitionSupported,
  VoicePlaybackStatus,
} from '../../services/voiceTeacherService';
import type {
  LearningBoardData,
  LearningLanguage,
  Lesson,
  LessonEvaluationResult,
  MentorChatMessage,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
} from '../../types/skillquest';
import { KitCircularProgress } from '../ui/AssetKitPrimitives';
import { XpProgressTrack } from '../gamification/XpProgressTrack';
import { AiTeacherCharacter, TeacherCharacterState } from './AiTeacherCharacter';
import { InteractiveLearningBoard } from './InteractiveLearningBoard';
import { SyncedSubtitleBar } from './SyncedSubtitleBar';
import { VoiceTeacherPlayer } from './VoiceTeacherPlayer';

interface LessonTheaterProps {
  subSkill: SubSkill;
  lesson: Lesson;
  moduleTitle: string;
  totalLessonsCount: number;
  nextLesson: Lesson | null;
  firstLinkedQuestId?: string;
  onExitToSyllabus: () => void;
  onSelectLesson: (lessonId: string) => void;
}

type TheaterPhase = 'explain' | 'practice';

const LEARNING_STEPS: {
  id: TeachingCycleStage;
  enTitle: string;
  arTitle: string;
  enSub: string;
  arSub: string;
}[] = [
  {
    id: 'understand',
    enTitle: 'Understand',
    arTitle: 'الفهم الأساسي',
    enSub: 'Core mental model',
    arSub: 'الفكرة الجوهرية للدرس',
  },
  {
    id: 'explore',
    enTitle: 'Explore',
    arTitle: 'الاستكشاف البصري',
    enSub: 'Interactive visual flow',
    arSub: 'مخطط وأمثلة تفاعلية',
  },
  {
    id: 'practice',
    enTitle: 'Practice',
    arTitle: 'التطبيق العملي',
    enSub: 'Hands-on exercise',
    arSub: 'تنفيذ التمرين التطبيقي',
  },
  {
    id: 'evaluate',
    enTitle: 'Evaluate',
    arTitle: 'التقييم الذكي',
    enSub: 'Check your understanding',
    arSub: 'مراجعة الإجابة وكشف الفجوات',
  },
  {
    id: 'apply',
    enTitle: 'Apply',
    arTitle: 'التثبيت والتوسع',
    enSub: 'Refine & real-world transfer',
    arSub: 'تطبيق عملي متقدم',
  },
  {
    id: 'reflect',
    enTitle: 'Reflect',
    arTitle: 'الإتمام والانتقال',
    enSub: 'Key takeaways & next step',
    arSub: 'الخلاصة وفتح الدرس التالي',
  },
];

function getStepOrderIndex(stage: TeachingCycleStage): number {
  if (stage === 'improve') return 3;
  const idx = LEARNING_STEPS.findIndex((s) => s.id === stage);
  return idx >= 0 ? idx : 0;
}

export function LessonTheater({
  subSkill,
  lesson,
  moduleTitle,
  totalLessonsCount,
  nextLesson,
  firstLinkedQuestId,
  onExitToSyllabus,
  onSelectLesson,
}: LessonTheaterProps) {
  const {
    profile,
    levelInfo,
    learningMemory,
    preferredLanguage,
    setPreferredLanguage,
    applyTutorMemoryUpdate,
    completeLesson,
    navigate,
    openAiStudio,
    showToast,
  } = useSkillQuest();

  const isAr = preferredLanguage === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  const completedSet = useMemo(
    () => new Set(profile.completedLessonIds ?? []),
    [profile.completedLessonIds]
  );
  const isLessonCompleted = completedSet.has(lesson.id);

  const [phase, setPhase] = useState<TheaterPhase>('explain');
  const [cycleStage, setCycleStage] = useState<TeachingCycleStage>('understand');
  const [statusInfo, setStatusInfo] = useState<TutorStatusInfo | null>(null);
  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [activeBeatIndex, setActiveBeatIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  // Voice, Subtitle, Progressive Reveal & Character sync state
  const [autoVoice, setAutoVoice] = useState(true);
  const [autoPlayNonce, setAutoPlayNonce] = useState(1);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>('idle');
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);
  const [spokenSentenceCount, setSpokenSentenceCount] = useState(0);
  const [playbackRatio, setPlaybackRatio] = useState(0);
  const [hasFinishedPlayback, setHasFinishedPlayback] = useState(false);
  const [revealAllOverride, setRevealAllOverride] = useState(false);
  const [fullScriptOpen, setFullScriptOpen] = useState(false);
  const [jumpWordReq, setJumpWordReq] = useState<{ wordIndex: number; nonce: number } | null>(
    null
  );
  const [activeInspectLabel, setActiveInspectLabel] = useState<string | null>(null);
  const [diagramCycleIdx, setDiagramCycleIdx] = useState(0);

  // Fullscreen classroom stage state (native Fullscreen API + CSS fallback inside iframes)
  const visualStageRef = useRef<HTMLElement | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState(false);
  const isFullscreenActive = isNativeFullscreen || isCssFullscreen;

  // Voice Microphone Question state
  const [isMicListening, setIsMicListening] = useState(false);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
  const micSupported = isSpeechRecognitionSupported();

  // Practice, Quiz & Evaluation Gate state
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [showExerciseHint, setShowExerciseHint] = useState(false);
  const [practiceNotes, setPracticeNotes] = useState('');
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<LessonEvaluationResult | null>(null);

  const initKeyRef = useRef<string | null>(null);

  const curriculumBoard = useMemo(
    () => buildLessonCurriculumBoard(subSkill, lesson),
    [lesson, subSkill]
  );

  const assistantMessages = useMemo(
    () => messages.filter((m) => m.role === 'assistant'),
    [messages]
  );

  const activeAssistantMsg =
    assistantMessages[Math.min(activeBeatIndex, Math.max(0, assistantMessages.length - 1))] ??
    null;

  const activeVisualBoard: LearningBoardData = useMemo(() => {
    if (activeAssistantMsg?.shouldShowVisual !== false && activeAssistantMsg?.boardContent) {
      return activeAssistantMsg.boardContent;
    }
    for (let i = Math.min(activeBeatIndex, assistantMessages.length - 1); i >= 0; i -= 1) {
      const m = assistantMessages[i];
      if (m.shouldShowVisual !== false && m.boardContent) {
        return m.boardContent;
      }
    }
    return curriculumBoard;
  }, [activeAssistantMsg, activeBeatIndex, assistantMessages, curriculumBoard]);

  const isLiveVisual = activeVisualBoard !== curriculumBoard;

  // Reset progressive reveal whenever switching to a different assistant explanation beat
  useEffect(() => {
    setPlaybackRatio(0);
    setActiveSentenceIdx(-1);
    setHasFinishedPlayback(false);
    setRevealAllOverride(false);
    setActiveInspectLabel(null);
  }, [activeAssistantMsg?.id, activeBeatIndex]);

  const visualSteps = useMemo(
    () => getBoardVisualSteps(activeVisualBoard),
    [activeVisualBoard]
  );

  const totalSentencesForMsg = useMemo(
    () => (activeAssistantMsg ? extractSpokenSentencePlan(activeAssistantMsg.content).length : 0),
    [activeAssistantMsg]
  );

  const effectiveRevealAll =
    revealAllOverride ||
    (!autoVoice && voiceStatus === 'idle' && playbackRatio <= 0 && !hasFinishedPlayback);

  const progressiveState = useMemo(
    () =>
      computeProgressiveRevealState({
        totalItems: visualSteps.length,
        activeSentenceIndex: activeSentenceIdx,
        totalSentences: spokenSentenceCount > 0 ? spokenSentenceCount : totalSentencesForMsg,
        playbackProgressRatio: playbackRatio,
        playbackStatus: voiceStatus,
        hasFinishedPlayback,
        revealAllOverride: effectiveRevealAll,
      }),
    [
      activeSentenceIdx,
      effectiveRevealAll,
      hasFinishedPlayback,
      playbackRatio,
      spokenSentenceCount,
      totalSentencesForMsg,
      visualSteps.length,
      voiceStatus,
    ]
  );

  const pointingTarget = useMemo(() => {
    if (activeInspectLabel) return activeInspectLabel;
    if (
      progressiveState.activeIndex >= 0 &&
      visualSteps[progressiveState.activeIndex]
    ) {
      return visualSteps[progressiveState.activeIndex].label;
    }
    return null;
  }, [activeInspectLabel, progressiveState.activeIndex, visualSteps]);

  // Derive concise shoulder callout hook from current explanation
  const characterCalloutText = useMemo(() => {
    if (isMicListening) {
      return isAr ? 'أنا أستمع لسؤالك الآن...' : "I'm listening to your question...";
    }
    if (isLoading || evalLoading) {
      return isAr
        ? 'أجهّز لك الشرح والمخطط التفاعلي...'
        : 'Preparing a clear explanation & visual...';
    }
    if (evalResult?.passed) {
      return isAr
        ? 'أحسنت! إجابتك متقنة ويمكنك الانتقال للدرس التالي.'
        : 'Awesome work! You are ready for the next lesson.';
    }
    if (evalResult && !evalResult.passed) {
      return isAr
        ? 'لا تقلق! لنراجع النقطة الغامضة معاً ونثبّتها.'
        : "No worries! Let's clarify that step together and try again.";
    }
    if (activeAssistantMsg) {
      const spans = extractSpokenSentencePlan(activeAssistantMsg.content);
      if (spans.length > 0) return spans[0].text;
    }
    return isAr
      ? `لنستكشف "${lesson.title}" خطوة بخطوة.`
      : `Let's understand "${lesson.title}" step by step.`;
  }, [
    activeAssistantMsg,
    evalLoading,
    evalResult,
    isAr,
    isLoading,
    isMicListening,
    lesson.title,
  ]);

  // Derive 8 expressive robot teacher states directly from live classroom events
  const teacherState: TeacherCharacterState = useMemo(() => {
    if (isMicListening) return 'listening';
    if (isLoading || evalLoading) return 'thinking';
    if (evalResult?.passed || cycleStage === 'reflect') return 'celebrating';
    if (evalResult && !evalResult.passed) return 'correcting';
    if (voiceStatus === 'playing') {
      return pointingTarget ? 'pointing' : 'speaking';
    }
    if (activeInspectLabel) return 'explaining';
    if (isLiveVisual && phase === 'explain') return 'pointing';
    return 'idle';
  }, [
    activeInspectLabel,
    cycleStage,
    evalLoading,
    evalResult,
    isLiveVisual,
    isLoading,
    isMicListening,
    phase,
    pointingTarget,
    voiceStatus,
  ]);

  // Sync native fullscreen listener & Escape key for CSS fullscreen fallback
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCssFullscreen) {
        setIsCssFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCssFullscreen]);

  const handleToggleFullscreen = useCallback(async () => {
    if (isFullscreenActive) {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore exit error
        }
      }
      setIsNativeFullscreen(false);
      setIsCssFullscreen(false);
      return;
    }

    const el = visualStageRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        setIsNativeFullscreen(true);
        return;
      } catch {
        // iFrame permissions may block native fullscreen — fall back cleanly to CSS classroom overlay
      }
    }
    setIsCssFullscreen(true);
  }, [isFullscreenActive]);

  const stopMicIfActive = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop?.();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }
    setIsMicListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopMicIfActive();
    };
  }, [stopMicIfActive]);

  const sendToTeacher = useCallback(
    async (
      promptText: string,
      mode: StudioLearningMode,
      options?: { isAutoIntro?: boolean; langOverride?: LearningLanguage }
    ) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      const lang = options?.langOverride ?? preferredLanguage;
      setErrorBanner(null);
      setActiveWordIndex(-1);
      setMicNotice(null);

      const userMsg: MentorChatMessage | null = options?.isAutoIntro
        ? null
        : {
            id: `u-${Date.now()}`,
            role: 'user',
            content: trimmed,
            mode,
            timestamp: new Date().toISOString(),
          };

      const historySnapshot = userMsg ? [...messages, userMsg] : [...messages];
      if (userMsg) {
        setMessages(historySnapshot);
        setInputValue('');
      }
      setIsLoading(true);

      try {
        const snapshot = buildTutorContextSnapshot({
          profile,
          learnerLevel: levelInfo.level,
          subSkill,
          lesson,
          moduleTitle,
          learnerNotes: practiceNotes,
        });

        const response = await aiTutorService.requestStudioGuidance({
          mode,
          message: trimmed,
          language: lang,
          context: snapshot,
          learningMemory,
          history: historySnapshot.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        });

        setCycleStage(response.cycleStage);

        if (response.memoryUpdate) {
          applyTutorMemoryUpdate({
            understoodTopic: response.memoryUpdate.understoodTopic,
            gapTopic: response.memoryUpdate.gapTopic,
            recommendedNext: response.memoryUpdate.recommendedNext,
          });
        }

        const assistantMsg: MentorChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          mode,
          cycleStage: response.cycleStage,
          hint: response.hint,
          boardContent: response.boardContent,
          shouldShowVisual: response.shouldShowVisual,
          suggestedPrompts: response.suggestedPrompts,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => {
          const next = [...prev, assistantMsg];
          const nextAssistantsCount = next.filter((m) => m.role === 'assistant').length;
          setActiveBeatIndex(Math.max(0, nextAssistantsCount - 1));
          return next;
        });
        setAutoPlayNonce((n) => n + 1);
      } catch (err: unknown) {
        if (err instanceof TutorApiError) {
          setErrorBanner(err.message);
        } else {
          setErrorBanner(
            lang === 'ar'
              ? 'تعذّر الاتصال بالمدرّس الذكي حالياً.'
              : 'Unable to reach the AI Mentor service right now.'
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      applyTutorMemoryUpdate,
      learningMemory,
      lesson,
      levelInfo.level,
      messages,
      moduleTitle,
      practiceNotes,
      preferredLanguage,
      profile,
      subSkill,
    ]
  );

  // Automatically greet and start teaching when entering a lesson or switching language
  useEffect(() => {
    const key = `${lesson.id}::${preferredLanguage}`;
    if (initKeyRef.current === key) return;
    initKeyRef.current = key;

    stopMicIfActive();
    setPhase('explain');
    setCycleStage('understand');
    setMessages([]);
    setActiveBeatIndex(0);
    setErrorBanner(null);
    setActiveWordIndex(-1);
    setActiveSentenceIdx(-1);
    setPlaybackRatio(0);
    setHasFinishedPlayback(false);
    setRevealAllOverride(false);
    setFullScriptOpen(false);
    setActiveInspectLabel(null);
    setCheckedSteps([]);
    setShowExerciseHint(false);
    setPracticeNotes('');
    setSelectedQuizOption(null);
    setQuizChecked(false);
    setEvalResult(null);
    setEvalError(null);

    let cancelled = false;
    void aiTutorService.checkStatus().then((info) => {
      if (cancelled) return;
      setStatusInfo(info);
      if (info.available) {
        const firstName = profile.displayName.split(' ')[0] || 'Learner';
        const introPrompt =
          preferredLanguage === 'ar'
            ? `رحّب بالمتعلم ${firstName} شخصياً في الدرس ${lesson.order}: "${lesson.title}" ضمن مهارة ${subSkill.name} (${moduleTitle})، مع مراعاة مستواه (Lv.${levelInfo.level}) وإنجازه (${(profile.completedLessonIds ?? []).length} دروس مكتملة)، واشرح الفكرة الجوهرية بأسلوب واضح وممتع مع مخطط بصري تفاعلي.`
            : `Welcome ${firstName} personally to Lesson ${lesson.order}: "${lesson.title}" in ${subSkill.name} (${moduleTitle}), adapting to Lv.${levelInfo.level} (${(profile.completedLessonIds ?? []).length} lessons completed). Explain the core mental model clearly with an interactive visual diagram.`;
        void sendToTeacher(introPrompt, 'introduce-lesson', {
          isAutoIntro: true,
          langOverride: preferredLanguage,
        });
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, preferredLanguage]);

  const handleToggleMic = () => {
    setMicNotice(null);
    if (isMicListening) {
      stopMicIfActive();
      return;
    }

    if (!micSupported) {
      setMicNotice(
        isAr
          ? 'الإدخال الصوتي غير مدعوم في هذا المتصفح — يمكنك كتابة سؤالك مباشرة.'
          : 'Browser voice microphone is unavailable here — type your question below.'
      );
      return;
    }

    // Cancel active TTS before capturing mic so speaker output isn't transcribed
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) return;

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = isAr ? 'ar-SA' : 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let latestTranscript = '';
      recognition.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i += 1) {
          parts.push(ev.results[i][0]?.transcript || '');
        }
        latestTranscript = parts.join(' ').trim();
        if (latestTranscript) {
          setInputValue(latestTranscript);
        }
      };

      recognition.onerror = (ev) => {
        setIsMicListening(false);
        recognitionRef.current = null;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setMicNotice(
            isAr
              ? 'يرجى السماح بصلاحية الميكروفون للتحدث مع المدرس.'
              : 'Microphone permission denied. Allow mic access or type your question.'
          );
        } else if (ev.error && ev.error !== 'aborted') {
          setMicNotice(
            isAr
              ? 'لم يتم التقاط صوت واضح. جرّب التحدث مجدداً أو اكتب سؤالك.'
              : 'Could not hear clearly. Try speaking again or type your question.'
          );
        }
      };

      recognition.onend = () => {
        setIsMicListening(false);
        recognitionRef.current = null;
        const spoken = latestTranscript.trim();
        if (spoken.length >= 2) {
          void sendToTeacher(spoken, 'teach-me');
        }
      };

      recognitionRef.current = recognition;
      setIsMicListening(true);
      recognition.start();
    } catch {
      setIsMicListening(false);
      setMicNotice(
        isAr
          ? 'تعذّر تشغيل الميكروفون الآن.'
          : 'Unable to start voice recognition right now.'
      );
    }
  };

  const handleInspectVisualElement = (label: string, detail?: string) => {
    setActiveInspectLabel(label);
    const prompt = isAr
      ? `اشرح لي العنصر "${label}"${detail ? ` (${detail})` : ''} في هذا المخطط بمثال عملي مبسط.`
      : `Zoom in and explain "${label}"${detail ? ` (${detail})` : ''} from this diagram with a clear practical example.`;
    void sendToTeacher(prompt, 'explain-this');
  };

  const handleRequestVisualType = (
    kind: 'flowchart' | 'decision' | 'concept_map' | 'timeline' | 'chart' | 'code'
  ) => {
    setActiveInspectLabel(null);
    const prompts: Record<typeof kind, { en: string; ar: string }> = {
      flowchart: {
        en: `Draw a clear step-by-step flowchart showing how "${lesson.title}" works from input to outcome.`,
        ar: `أنشئ مخططاً انسيابياً واضحاً يوضح آلية عمل "${lesson.title}" خطوة بخطوة.`,
      },
      decision: {
        en: `Build a branching decision tree (Start -> Condition? -> Yes/No -> Result) showing key choices in "${lesson.title}".`,
        ar: `أنشئ شجرة قرار منطقية (البداية -> الشرط؟ -> نعم/لا -> النتيجة) توضح أهم القرارات في "${lesson.title}".`,
      },
      concept_map: {
        en: `Build a visual concept map connecting the key ideas inside "${lesson.title}".`,
        ar: `أنشئ خريطة مفاهيم تربط الأفكار الأساسية في درس "${lesson.title}".`,
      },
      timeline: {
        en: `Show a clear milestone timeline of stages and progression for "${lesson.title}".`,
        ar: `اعرض خطاً زمنياً واضحاً لمراحل وتطور "${lesson.title}".`,
      },
      chart: {
        en: `Create a quantitative bar and trend chart visualizing the impact or progression of "${lesson.title}".`,
        ar: `أنشئ رسماً بيانياً مقارناً مع خط اتجاه يوضح أثر وتقدّم "${lesson.title}".`,
      },
      code: {
        en: `Show a clean, practical code or template example illustrating "${lesson.title}".`,
        ar: `اعرض مثالاً عملياً أو نموذجاً تطبيقياً واضحاً يشرح "${lesson.title}".`,
      },
    };
    void sendToTeacher(prompts[kind][preferredLanguage], 'explain-this');
  };

  const handleCycleAnotherDiagram = () => {
    const cycleOrder: Array<'flowchart' | 'decision' | 'concept_map' | 'timeline' | 'chart'> = [
      'flowchart',
      'decision',
      'concept_map',
      'timeline',
      'chart',
    ];
    const nextKind = cycleOrder[diagramCycleIdx % cycleOrder.length];
    setDiagramCycleIdx((prev) => prev + 1);
    handleRequestVisualType(nextKind);
  };

  const isQuizCorrect =
    quizChecked && selectedQuizOption === lesson.quiz.correctIndex;

  const handleEvaluateExercise = async () => {
    const trimmed = practiceNotes.trim();
    if (trimmed.length < 10) {
      setEvalError(
        isAr
          ? 'اكتب إجابتك الفعلية للتمرين (10 أحرف على الأقل) قبل إرسالها للمراجعة.'
          : 'Write a real exercise response (at least 10 characters) before submitting for AI evaluation.'
      );
      return;
    }

    setEvalError(null);
    setEvalLoading(true);
    setCycleStage('evaluate');

    try {
      const snapshot = buildTutorContextSnapshot({
        profile,
        learnerLevel: levelInfo.level,
        subSkill,
        lesson,
        moduleTitle,
        learnerNotes: trimmed,
      });

      const result = await aiTutorService.evaluateSubmission({
        submission: trimmed,
        language: preferredLanguage,
        context: snapshot,
        completedStepsCount: checkedSteps.length,
        totalStepsCount: lesson.exercise.deliverableSteps.length,
        quizAnswered: quizChecked,
        quizCorrect: Boolean(isQuizCorrect),
      });

      setEvalResult(result);
      setCycleStage(result.passed ? 'apply' : 'improve');

      if (result.passed) {
        applyTutorMemoryUpdate({
          understoodTopic: lesson.title,
          recommendedNext: result.nextRecommendation,
        });
      } else {
        applyTutorMemoryUpdate({
          gapTopic: lesson.title,
          recommendedNext: result.improvementGuidance,
        });
      }
    } catch (err: unknown) {
      if (err instanceof TutorApiError) {
        setEvalError(err.message);
      } else {
        setEvalError(
          isAr
            ? 'تعذّر تقييم الإجابة الآن. حاول مجدداً.'
            : 'Unable to evaluate your submission right now.'
        );
      }
    } finally {
      setEvalLoading(false);
    }
  };

  const handleReExplainMistakes = () => {
    const gapContext = evalResult
      ? `${evalResult.mistakes.join(' | ')} — ${evalResult.improvementGuidance}`
      : lesson.conceptSummary;

    const prompt = isAr
      ? `واجهت صعوبة في التمرين (${gapContext}). أعد شرح المفهوم بأسلوب أبسط مع رسم أو مخطط يوضح الخطأ وكيف أصححه.`
      : `I struggled with this exercise (${gapContext}). Re-explain the concept more simply with a visual comparison showing the mistake and how to fix it.`;

    setPhase('explain');
    void sendToTeacher(prompt, 're-explain-gap');
  };

  const isNextUnlocked = isLessonCompleted || Boolean(evalResult?.passed);

  const handleCompleteAndAdvance = () => {
    if (!isNextUnlocked) {
      showToast(
        isAr ? 'أكمل التقييم أولاً' : 'Pass the practice evaluation first',
        isAr
          ? 'أرسل إجابتك للمدرس الذكي للحصول على التقييم وفتح الدرس التالي.'
          : 'Submit your exercise response for AI review to unlock the next lesson.',
        'warning'
      );
      return;
    }

    setCycleStage('reflect');
    completeLesson(subSkill.id, lesson.id, lesson.xpReward, evalResult?.score);

    if (nextLesson) {
      onSelectLesson(nextLesson.id);
    } else if (firstLinkedQuestId) {
      navigate('quest-detail', { questId: firstLinkedQuestId });
    } else {
      onExitToSyllabus();
    }
  };

  const lessonProgressPct = Math.round((lesson.order / Math.max(1, totalLessonsCount)) * 100);
  const currentStepIdx = getStepOrderIndex(cycleStage);

  return (
    <div
      dir={dir}
      className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-5 space-y-4"
    >
      {/* A. Clean Lesson Header (Unboxed breadcrumb metadata + controls) */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitToSyllabus}
            aria-label={isAr ? 'العودة للمنهج' : 'Back to syllabus'}
            className="sq-glass-btn min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{isAr ? 'المنهج' : 'Syllabus'}</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#C4B5FD]">
              <span className="truncate">{subSkill.name}</span>
              <span aria-hidden="true" className="text-[#9CA3AF]">
                ›
              </span>
              <span className="truncate text-[#9CA3AF]">
                {moduleTitle.replace(/^Module \d+:\s*/, '')}
              </span>
              <span aria-hidden="true" className="text-[#9CA3AF]">
                ›
              </span>
              <span className="font-mono-num text-[#B6F36A] whitespace-nowrap">
                {isAr
                  ? `الدرس ${lesson.order} من ${totalLessonsCount}`
                  : `Lesson ${lesson.order} of ${totalLessonsCount}`}
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#F3F4F6] text-balance truncate">
              {lesson.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Active Stage Switcher */}
          <div
            role="tablist"
            aria-label="Lesson Theater Stage"
            className="inline-flex items-center rounded-xl border border-white/10 bg-[#080C1B] p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={phase === 'explain'}
              onClick={() => setPhase('explain')}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                phase === 'explain'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'الشرح البصري' : 'Visual Classroom'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={phase === 'practice'}
              onClick={() => {
                setCycleStage('practice');
                setPhase('practice');
              }}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                phase === 'practice'
                  ? 'sq-btn-primary text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'التمرين والتقييم' : 'Practice & Gate'}</span>
            </button>
          </div>

          {/* Bilingual Toggle */}
          <div
            role="group"
            aria-label="Lesson language"
            className="inline-flex items-center rounded-xl border border-[#8B5CF6]/30 bg-[#080C1B] p-1 gap-1"
          >
            <Languages className="w-3.5 h-3.5 text-[#C4B5FD] mx-1" aria-hidden="true" />
            {(['en', 'ar'] as const).map((langOpt) => (
              <button
                key={langOpt}
                type="button"
                onClick={() => setPreferredLanguage(langOpt)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  preferredLanguage === langOpt
                    ? 'bg-[#B6F36A] text-[#0B0F1E]'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {langOpt === 'ar' ? 'العربية' : 'English'}
              </button>
            ))}
          </div>

          {/* Auto-Voice Toggle */}
          <button
            type="button"
            onClick={() => setAutoVoice((prev) => !prev)}
            className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              autoVoice
                ? 'border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]'
                : 'border-white/10 bg-[#121933] text-[#9CA3AF]'
            }`}
          >
            {autoVoice ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {autoVoice
                ? isAr
                  ? 'نطق تلقائي'
                  : 'Auto Voice'
                : isAr
                  ? 'نطق يدوي'
                  : 'Manual'}
            </span>
          </button>
        </div>
      </header>

      {/* MAIN GRID: Visual Classroom Stage (9 cols) + Progress & Learning Steps Rail (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT/CENTER STAGE */}
        <main className="lg:col-span-9 space-y-4 min-w-0">
          {phase === 'explain' ? (
            <>
              {/* B. Unified Visual Teaching Stage: Animated Robot Teacher + Large Central Whiteboard */}
              <section
                ref={visualStageRef}
                aria-label="Visual Teaching Stage"
                className={`relative rounded-3xl border border-[#8B5CF6]/35 bg-gradient-to-br from-[#121735]/95 via-[#0C1124]/98 to-[#090D1C]/98 p-4 sm:p-5 space-y-4 shadow-[0_24px_60px_-24px_rgba(139,92,246,0.48)] ${
                  isCssFullscreen
                    ? 'fixed inset-0 z-50 rounded-none overflow-y-auto'
                    : isNativeFullscreen
                      ? 'overflow-y-auto'
                      : 'overflow-hidden'
                }`}
              >
                {/* Stage Top Bar: Live Status + Beat Pager + Diagram Format Switchers */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#D1D5DB]">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        statusInfo?.available ? 'bg-[#B6F36A]' : 'bg-amber-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[#F3F4F6]">
                      {statusInfo?.available
                        ? isAr
                          ? 'المعلّم الذكي التفاعلي'
                          : 'AI Teacher Active'
                        : isAr
                          ? 'مطلوب GEMINI_API_KEY'
                          : 'GEMINI_API_KEY Needed'}
                    </span>
                    {assistantMessages.length > 1 && (
                      <div className="inline-flex items-center gap-1 ms-2">
                        <button
                          type="button"
                          disabled={activeBeatIndex <= 0}
                          onClick={() => {
                            setActiveWordIndex(-1);
                            setActiveBeatIndex((i) => Math.max(0, i - 1));
                          }}
                          aria-label="Previous explanation beat"
                          className="w-7 h-7 rounded-lg border border-white/10 bg-[#0B1022] text-[#D1D5DB] flex items-center justify-center disabled:opacity-40"
                        >
                          <ChevronLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                        </button>
                        <span className="font-mono-num text-[11px] text-[#C4B5FD] px-1">
                          {activeBeatIndex + 1}/{assistantMessages.length}
                        </span>
                        <button
                          type="button"
                          disabled={activeBeatIndex >= assistantMessages.length - 1}
                          onClick={() => {
                            setActiveWordIndex(-1);
                            setActiveBeatIndex((i) =>
                              Math.min(assistantMessages.length - 1, i + 1)
                            );
                          }}
                          aria-label="Next explanation beat"
                          className="w-7 h-7 rounded-lg border border-white/10 bg-[#0B1022] text-[#D1D5DB] flex items-center justify-center disabled:opacity-40"
                        >
                          <ChevronRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Diagram Format Quick Switchers */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'flowchart', en: 'Flowchart', ar: 'تدفق', Icon: GitBranch },
                        { id: 'decision', en: 'Decision', ar: 'شجرة قرار', Icon: GitFork },
                        { id: 'concept_map', en: 'Concept Map', ar: 'خريطة مفاهيم', Icon: Network },
                        { id: 'timeline', en: 'Timeline', ar: 'خط زمني', Icon: CalendarClock },
                        { id: 'chart', en: 'Chart', ar: 'رسم بياني', Icon: BarChart3 },
                        { id: 'code', en: 'Example', ar: 'مثال عملي', Icon: Code2 },
                      ] as const
                    ).map(({ id, en, ar, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleRequestVisualType(id)}
                        className="min-h-[32px] px-2.5 py-1 rounded-xl border border-[#8B5CF6]/30 bg-[#0B1022]/85 hover:border-[#B6F36A]/60 text-[11px] font-medium text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isAr ? ar : en}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Character + Large Central Whiteboard Grid (dir=ltr keeps robot pointing rightward toward whiteboard without flipping chest logo) */}
                <div
                  dir="ltr"
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  {/* Animated 3D Graduation-Cap Robot Teacher */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center">
                    <AiTeacherCharacter
                      state={teacherState}
                      language={preferredLanguage}
                      calloutText={characterCalloutText}
                      pointingTarget={pointingTarget}
                    />
                  </div>

                  {/* Large Central Interactive Whiteboard */}
                  <div dir={dir} className="md:col-span-8 min-w-0">
                    {errorBanner && (
                      <div
                        role="alert"
                        className="mb-3 rounded-xl border border-amber-400/45 bg-amber-500/10 p-3 flex items-start justify-between gap-3 text-xs text-amber-100"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                          <span>{errorBanner}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void sendToTeacher(
                              isAr
                                ? `اشرح لي الدرس "${lesson.title}" بوضوح.`
                                : `Introduce Lesson "${lesson.title}" clearly.`,
                              'introduce-lesson',
                              { isAutoIntro: assistantMessages.length === 0 }
                            )
                          }
                          className="text-[11px] font-semibold text-[#B6F36A] hover:underline shrink-0"
                        >
                          {isAr ? 'إعادة المحاولة' : 'Retry'}
                        </button>
                      </div>
                    )}

                    <InteractiveLearningBoard
                      board={activeVisualBoard}
                      isLiveAiBoard={isLiveVisual}
                      language={preferredLanguage}
                      activeInspectLabel={activeInspectLabel}
                      isAnimatingFlow={voiceStatus === 'playing'}
                      revealedCount={progressiveState.revealedCount}
                      activeElementIndex={progressiveState.activeIndex}
                      totalVisualSteps={visualSteps.length}
                      revealAll={effectiveRevealAll}
                      onToggleRevealAll={() => setRevealAllOverride((prev) => !prev)}
                      onInspectElement={handleInspectVisualElement}
                      onPracticePrompt={(p) => void sendToTeacher(p, 'test-knowledge')}
                    />
                  </div>
                </div>

                {/* Active-Sentence Synchronized Subtitles + Expandable CC Full Script */}
                {activeAssistantMsg && (
                  <SyncedSubtitleBar
                    markdown={activeAssistantMsg.content}
                    activeWordIndex={activeWordIndex}
                    language={preferredLanguage}
                    fullScriptOpen={fullScriptOpen}
                    hideInlineCcButton={true}
                    onToggleFullScript={() => setFullScriptOpen((prev) => !prev)}
                    onWordClick={(wIdx) => {
                      setHasFinishedPlayback(false);
                      setJumpWordReq({ wordIndex: wIdx, nonce: Date.now() });
                    }}
                    hint={activeAssistantMsg.hint}
                  />
                )}

                {/* Full Stage Audio Control Bar (Volume, Voice Picker, Speed, CC, Fullscreen) */}
                {activeAssistantMsg && (
                  <VoiceTeacherPlayer
                    text={activeAssistantMsg.content}
                    language={preferredLanguage}
                    autoPlay={autoVoice}
                    autoPlayNonce={autoPlayNonce}
                    hideTranscriptBox={true}
                    showWaveform={true}
                    captionsOpen={fullScriptOpen}
                    onToggleCaptions={() => setFullScriptOpen((prev) => !prev)}
                    isFullscreen={isFullscreenActive}
                    onToggleFullscreen={() => void handleToggleFullscreen()}
                    jumpToWordRequest={jumpWordReq}
                    onActiveWordChange={setActiveWordIndex}
                    onActiveSentenceChange={(sIdx, sList) => {
                      setActiveSentenceIdx(sIdx);
                      setSpokenSentenceCount(sList.length);
                    }}
                    onProgressChange={(ratio) => {
                      setPlaybackRatio(ratio);
                      if (ratio < 0.99) {
                        setHasFinishedPlayback(false);
                      }
                    }}
                    onPlaybackFinished={() => {
                      setPlaybackRatio(1);
                      setHasFinishedPlayback(true);
                    }}
                    onPlaybackStatusChange={setVoiceStatus}
                  />
                )}
              </section>

              {/* C. Teacher Interaction Dock: 5 Quick Pedagogy Actions + Mic + Question Composer */}
              <section
                aria-label="Ask AI Teacher"
                className="rounded-2xl border border-white/10 bg-[#0B1022]/90 p-3.5 sm:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      void sendToTeacher(
                        isAr
                          ? `اشرح "${lesson.title}" بأسلوب أبسط وتشبيه يومي واضح.`
                          : `Explain "${lesson.title}" much more simply using an everyday analogy.`,
                        'explain-this'
                      )
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933] hover:border-[#B6F36A]/60 text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#FACC15]" aria-hidden="true" />
                    <span>{isAr ? 'اشرح ببساطة' : 'Explain Simpler'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      void sendToTeacher(
                        isAr
                          ? `أعطني مثالاً عملياً واقعياً يوضح "${lesson.title}".`
                          : `Give me a concrete real-world example demonstrating "${lesson.title}".`,
                        'teach-me'
                      )
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933] hover:border-[#B6F36A]/60 text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>{isAr ? 'أعطني مثالاً عملياً' : 'Give Me an Example'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleCycleAnotherDiagram}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933] hover:border-[#B6F36A]/60 text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                    <span>{isAr ? 'اعرض رسماً توضيحياً آخر' : 'Show Another Diagram'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      void sendToTeacher(
                        isAr
                          ? `اطرح عليّ سؤالاً تفاعلياً قصيراً حول "${lesson.title}" لأفكر فيه معك.`
                          : `Ask me one short interactive thinking question about "${lesson.title}" before moving on.`,
                        'test-knowledge'
                      )
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933] hover:border-[#B6F36A]/60 text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <MessageCircleQuestion
                      className="w-3.5 h-3.5 text-[#A78BFA]"
                      aria-hidden="true"
                    />
                    <span>{isAr ? 'اسألني سؤالاً' : 'Ask Me a Question'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      void sendToTeacher(
                        isAr
                          ? `اختبر فهمي بسؤال تطبيقي متدرّج حول "${lesson.title}" دون كشف الإجابة.`
                          : `Test my understanding of "${lesson.title}" with a focused diagnostic check question.`,
                        'test-knowledge'
                      )
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933] hover:border-[#B6F36A]/60 text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <Target className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                    <span>{isAr ? 'اختبر فهمي' : 'Test My Understanding'}</span>
                  </button>
                </div>

                {/* Microphone Voice Question + Text Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendToTeacher(inputValue, 'teach-me');
                  }}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={
                      isMicListening
                        ? isAr
                          ? 'إيقاف الميكروفون'
                          : 'Stop microphone'
                        : isAr
                          ? 'اسأل المدرس بالصوت'
                          : 'Ask AI Teacher by voice'
                    }
                    title={
                      isMicListening
                        ? isAr
                          ? 'اضغط للإيقاف والإرسال'
                          : 'Click to stop & send'
                        : isAr
                          ? 'تحدث لطرح سؤالك'
                          : 'Speak your question'
                    }
                    className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                      isMicListening
                        ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8] animate-pulse'
                        : 'border-[#8B5CF6]/35 bg-[#121933] hover:border-[#38BDF8]/60 text-[#DDD6FE]'
                    }`}
                  >
                    {isMicListening ? (
                      <MicOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Mic className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      isMicListening
                        ? isAr
                          ? 'جاري الاستماع إلى صوتك...'
                          : 'Listening... speak your question'
                        : isAr
                          ? `اسأل المدرّس الذكي أي سؤال حول "${lesson.title}"...`
                          : `Ask your AI Teacher anything about "${lesson.title}"...`
                    }
                    aria-label="Ask your AI Teacher"
                    className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
                  />

                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    aria-label="Send question"
                    className="sq-btn-primary min-h-[44px] min-w-[44px] px-4 rounded-xl text-white flex items-center justify-center disabled:opacity-45 shrink-0"
                  >
                    <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </button>
                </form>

                {micNotice && (
                  <p className="text-xs text-amber-300 leading-snug">{micNotice}</p>
                )}

                {activeAssistantMsg?.suggestedPrompts &&
                  activeAssistantMsg.suggestedPrompts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {activeAssistantMsg.suggestedPrompts.map((sp, i) => (
                        <button
                          key={i}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendToTeacher(sp, 'teach-me')}
                          className="text-[11px] px-2.5 py-1 rounded-lg border border-white/10 bg-[#070A16] hover:border-[#8B5CF6]/55 text-[#C4B5FD] hover:text-[#F3F4F6] text-start transition-colors"
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  )}
              </section>
            </>
          ) : (
            /* E. STAGE 2: PRACTICE, HONEST AI EVALUATION & GATED PROGRESSION */
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <section className="xl:col-span-7 sq-kit-card rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <p className="font-mono-num text-[11px] font-semibold text-[#B6F36A]">
                      {isAr
                        ? 'المرحلة الثانية · التطبيق والتقييم'
                        : 'Stage 2 · Practical Application'}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6]">
                      {lesson.exercise.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowExerciseHint((prev) => !prev)}
                    className="sq-glass-btn min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold text-[#C4B5FD] hover:text-[#B6F36A] inline-flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {showExerciseHint
                        ? isAr
                          ? 'إخفاء التلميح'
                          : 'Hide Hint'
                        : isAr
                          ? 'عرض تلميح'
                          : 'Show Hint'}
                    </span>
                  </button>
                </div>

                <p className="text-sm text-[#D1D5DB] leading-relaxed">{lesson.exercise.prompt}</p>

                {showExerciseHint && (
                  <div className="rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3.5 py-2.5 text-xs text-[#DDD6FE]">
                    <span className="font-semibold text-[#B6F36A]">
                      {isAr ? 'تلميح: ' : 'Hint: '}
                    </span>
                    {lesson.exercise.hint}
                  </div>
                )}

                <div className="space-y-2">
                  {lesson.exercise.deliverableSteps.map((stepText, idx) => {
                    const checked = checkedSteps.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() =>
                          setCheckedSteps((prev) =>
                            prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                          )
                        }
                        className={`w-full text-start rounded-xl border px-3.5 py-2.5 flex items-start gap-3 transition-colors ${
                          checked
                            ? 'border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#F3F4F6]'
                            : 'border-white/10 bg-[#121933]/70 hover:border-[#8B5CF6]/45 text-[#D1D5DB]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-0.5" />
                        )}
                        <span className="text-xs sm:text-sm">{stepText}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#080C1B]/90 p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#C4B5FD]">
                    {isAr ? 'تحقق سريع من الفهم:' : 'Quick Comprehension Check:'}
                  </p>
                  <p className="text-sm font-medium text-[#F3F4F6]">{lesson.quiz.question}</p>
                  <div className="space-y-1.5">
                    {lesson.quiz.options.map((opt, idx) => {
                      const selected = selectedQuizOption === idx;
                      const isCorrectOpt = idx === lesson.quiz.correctIndex;
                      let optClass =
                        'border-white/10 bg-[#121933]/70 hover:border-[#8B5CF6]/50 text-[#D1D5DB]';
                      if (quizChecked && selected && isCorrectOpt) {
                        optClass = 'border-[#B6F36A] bg-[#B6F36A]/15 text-[#F3F4F6]';
                      } else if (quizChecked && selected && !isCorrectOpt) {
                        optClass = 'border-amber-400/70 bg-amber-500/10 text-amber-100';
                      } else if (selected) {
                        optClass = 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F3F4F6]';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedQuizOption(idx);
                            setQuizChecked(true);
                          }}
                          className={`w-full text-start rounded-lg border px-3 py-2 text-xs flex items-center gap-2.5 transition-colors ${optClass}`}
                        >
                          <span className="font-mono-num font-bold px-1.5 py-0.5 rounded bg-[#080C1B] border border-white/10">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {quizChecked && (
                    <p className={`text-xs ${isQuizCorrect ? 'text-[#B6F36A]' : 'text-amber-300'}`}>
                      {lesson.quiz.explanation}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="theater-exercise-answer"
                    className="block text-xs font-semibold text-[#DDD6FE]"
                  >
                    {isAr
                      ? 'اكتب إجابتك العملية هنا ليراجعها المعلّم الذكي:'
                      : 'Write your practical solution here for AI Teacher review:'}
                  </label>
                  <textarea
                    id="theater-exercise-answer"
                    rows={5}
                    value={practiceNotes}
                    onChange={(e) => setPracticeNotes(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب خطوات الحل، المثال، أو الكود الخاص بك...'
                        : 'Write your problem breakdown, solution steps, or code...'
                    }
                    className="w-full p-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>

                {evalError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-amber-400/45 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-amber-100"
                  >
                    <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{evalError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase('explain')}
                    className="sq-glass-btn min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold text-[#D1D5DB] hover:text-[#F3F4F6] inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    <span>{isAr ? 'رجوع للشرح البصري' : 'Back to Visual Classroom'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={evalLoading}
                    onClick={() => void handleEvaluateExercise()}
                    className="sq-btn-primary min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-55"
                  >
                    {evalLoading ? (
                      <Compass className="w-4 h-4 animate-spin text-[#B6F36A]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#B6F36A]" />
                    )}
                    <span>
                      {evalLoading
                        ? isAr
                          ? 'جاري مراجعة إجابتك...'
                          : 'Reviewing Your Answer...'
                        : isAr
                          ? 'أرسل الإجابة للتقييم'
                          : 'Submit for AI Review'}
                    </span>
                  </button>
                </div>
              </section>

              {/* Evaluation Verdict & Teacher Reaction */}
              <aside className="xl:col-span-5 sq-kit-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <AiTeacherCharacter
                      state={
                        evalLoading
                          ? 'thinking'
                          : evalResult?.passed
                            ? 'celebrating'
                            : evalResult
                              ? 'correcting'
                              : 'idle'
                      }
                      language={preferredLanguage}
                      compact
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                        {isAr ? 'قرار المعلّم الذكي' : 'AI Teacher Verdict'}
                      </h3>
                      <p className="text-[11px] text-[#9CA3AF]">
                        {isAr
                          ? 'تقييم حقيقي لإجابتك قبل الانتقال'
                          : 'Honest answer check before advancing'}
                      </p>
                    </div>
                  </div>
                  {evalResult && (
                    <span
                      className={`font-mono-num text-sm font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                        evalResult.passed
                          ? 'border-[#B6F36A]/55 bg-[#B6F36A]/15 text-[#B6F36A]'
                          : 'border-amber-400/55 bg-amber-500/15 text-amber-200'
                      }`}
                    >
                      {evalResult.score}%
                    </span>
                  )}
                </div>

                {!evalResult && !evalLoading && (
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {isAr
                      ? 'اكتب حل التمرين في المساحة المجاورة ثم أرسله. سيحلل المعلّم الذكي إجابتك، يوضح الأخطاء إن وجدت، ويفتح الدرس التالي عند النجاح.'
                      : 'Write your exercise solution and click Submit for AI Review. Your AI Teacher analyzes your real answer, explains mistakes, and unlocks the next lesson upon passing.'}
                  </p>
                )}

                {evalResult && (
                  <div className="space-y-3 text-xs">
                    <div
                      className={`rounded-xl border p-3.5 space-y-1.5 ${
                        evalResult.passed
                          ? 'border-[#B6F36A]/45 bg-[#0F1E28]'
                          : 'border-amber-400/45 bg-[#1D1627]'
                      }`}
                    >
                      <p className="font-display text-sm font-bold text-[#F3F4F6] inline-flex items-center gap-2">
                        {evalResult.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#B6F36A]" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-300" />
                        )}
                        <span>
                          {evalResult.passed
                            ? isAr
                              ? 'مستعد للانتقال للدرس التالي!'
                              : 'Ready to Advance!'
                            : isAr
                              ? 'تحتاج إلى توضيح وتحسين قبل الانتقال'
                              : 'Needs Clarification Before Advancing'}
                        </span>
                      </p>
                      <p className="text-[#E5E7EB] leading-relaxed">{evalResult.summary}</p>
                    </div>

                    <VoiceTeacherPlayer
                      text={`${evalResult.summary} ${evalResult.improvementGuidance}`}
                      language={preferredLanguage}
                      compact
                      hideTranscriptBox
                      showWaveform={false}
                    />

                    {evalResult.strengths.length > 0 && (
                      <div className="rounded-xl border border-white/10 bg-[#0B1022] p-3 space-y-1">
                        <p className="font-semibold text-[#B6F36A]">
                          {isAr ? 'نقاط القوة:' : 'What You Got Right:'}
                        </p>
                        <ul className="space-y-1 text-[#E5E7EB]">
                          {evalResult.strengths.map((s, idx) => (
                            <li key={idx}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {evalResult.mistakes.length > 0 && (
                      <div className="rounded-xl border border-amber-400/30 bg-[#181426] p-3 space-y-1">
                        <p className="font-semibold text-amber-300">
                          {isAr ? 'الأخطاء أو النقاط الناقصة:' : 'Mistakes & Gaps Found:'}
                        </p>
                        <ul className="space-y-1 text-amber-100/90">
                          {evalResult.mistakes.map((m, idx) => (
                            <li key={idx}>• {m}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="rounded-xl border border-white/10 bg-[#0B1022] p-3 space-y-1">
                      <p className="font-semibold text-[#C4B5FD]">
                        {isAr ? 'كيف تحسّن إجابتك:' : 'Guidance to Improve:'}
                      </p>
                      <p className="text-[#D1D5DB] leading-relaxed">
                        {evalResult.improvementGuidance}
                      </p>
                    </div>

                    {!evalResult.passed && (
                      <button
                        type="button"
                        onClick={handleReExplainMistakes}
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#8B5CF6]/55 bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 text-xs font-semibold text-[#F3F4F6] inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#B6F36A]" />
                        <span>
                          {isAr
                            ? 'أعد شرح النقطة الغامضة بالصوت والرسم'
                            : 'Re-explain Missed Concept (Visual + Voice)'}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <button
                    type="button"
                    onClick={handleCompleteAndAdvance}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                      isNextUnlocked
                        ? 'bg-[#B6F36A] hover:bg-[#a6e755] text-[#0B0F1E]'
                        : 'border border-white/15 bg-[#121933] text-[#9CA3AF]'
                    }`}
                  >
                    {isNextUnlocked ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>
                      {nextLesson
                        ? isLessonCompleted
                          ? isAr
                            ? `الانتقال للدرس ${nextLesson.order}`
                            : `Next: Lesson ${nextLesson.order}`
                          : isAr
                            ? `اعتماد الدرس (+${lesson.xpReward} XP) والانتقال للتالي`
                            : `Complete (+${lesson.xpReward} XP) & Next Lesson`
                        : isAr
                          ? `إتمام المسار (+${lesson.xpReward} XP)`
                          : `Complete Lesson (+${lesson.xpReward} XP)`}
                    </span>
                    <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </aside>
            </div>
          )}
        </main>

        {/* D. RIGHT PROGRESS & LEARNING STEPS RAIL (matches reference layout) */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Lesson Progress Card */}
          <section className="rounded-2xl border border-white/10 bg-[#0B1022]/90 p-4 space-y-3.5">
            <h2 className="font-display text-sm font-bold text-[#F3F4F6]">
              {isAr ? 'تقدّم الدرس' : 'Lesson Progress'}
            </h2>

            <div className="flex items-center gap-3.5">
              <KitCircularProgress percent={lessonProgressPct} size={54} strokeWidth={5} />
              <div className="min-w-0 space-y-1">
                <p className="font-mono-num text-xs text-[#C4B5FD]">
                  {isAr
                    ? `الدرس ${lesson.order} من ${totalLessonsCount}`
                    : `Lesson ${lesson.order} of ${totalLessonsCount}`}
                </p>
                <p className="text-xs font-semibold text-[#F3F4F6] truncate">{lesson.title}</p>
              </div>
            </div>

            <XpProgressTrack
              variant="xp"
              percent={lessonProgressPct}
              currentValueLabel={`${(profile.completedLessonIds ?? []).length} completed`}
              targetValueLabel={`+${lesson.xpReward} XP`}
            />
          </section>

          {/* 6-Step Learning Steps Rail */}
          <section className="rounded-2xl border border-white/10 bg-[#0B1022]/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="font-display text-sm font-bold text-[#F3F4F6]">
                {isAr ? 'مراحل التعلّم' : 'Learning Steps'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  openAiStudio({ subSkillId: subSkill.id, lessonId: lesson.id, mode: 'teach-me' })
                }
                className="text-[11px] font-medium text-[#C4B5FD] hover:text-[#B6F36A] whitespace-nowrap"
              >
                {isAr ? 'الاستوديو ↗' : 'AI Studio ↗'}
              </button>
            </div>

            <div className="space-y-1.5">
              {LEARNING_STEPS.map((step, idx) => {
                const isDone = idx < currentStepIdx || isLessonCompleted;
                const isActive = idx === currentStepIdx && !isLessonCompleted;
                const isPracticeStep = idx >= 2;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (isPracticeStep) {
                        setCycleStage(step.id);
                        setPhase('practice');
                      } else {
                        setPhase('explain');
                      }
                    }}
                    className={`w-full text-start rounded-xl border px-3 py-2.5 flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'border-[#8B5CF6]/70 bg-[#8B5CF6]/20'
                        : isDone
                          ? 'border-[#B6F36A]/35 bg-[#B6F36A]/5 hover:border-[#B6F36A]/55'
                          : 'border-white/5 bg-[#080C1B]/70 hover:border-white/15'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-[#B6F36A] text-[#0B0F1E]'
                          : isActive
                            ? 'bg-[#8B5CF6] text-white'
                            : 'bg-[#151D38] text-[#9CA3AF]'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : isActive ? (
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isActive || isDone ? 'text-[#F3F4F6]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {isAr ? step.arTitle : step.enTitle}
                      </p>
                      <p className="text-[11px] text-[#9CA3AF] truncate">
                        {isAr ? step.arSub : step.enSub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {phase === 'explain' && (
              <button
                type="button"
                onClick={() => {
                  setCycleStage('practice');
                  setPhase('practice');
                }}
                className="w-full min-h-[44px] mt-2 px-4 py-2.5 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] text-[#0B0F1E] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {isAr ? 'ابدأ التمرين والتقييم' : 'Start Practice & Evaluation'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            )}
          </section>

          {/* Compact Lesson Memory Peek */}
          {(learningMemory.needsReviewTopics.length > 0 ||
            learningMemory.understoodTopics.length > 0) && (
            <section className="rounded-2xl border border-white/10 bg-[#0B1022]/85 p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-[#DDD6FE]">
                {isAr ? 'ذاكرة المعلّم' : 'Teacher Memory'}
              </p>
              {learningMemory.needsReviewTopics[0] && (
                <p className="text-[#FDE68A] leading-snug">
                  {isAr ? 'يحتاج مراجعة: ' : 'Needs review: '}
                  {learningMemory.needsReviewTopics[0]}
                </p>
              )}
              {learningMemory.understoodTopics[0] && (
                <p className="text-[#B6F36A] leading-snug">
                  {isAr ? 'مفهوم متقن: ' : 'Understood: '}
                  {learningMemory.understoodTopics[0]}
                </p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
