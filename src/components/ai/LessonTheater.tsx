import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  HelpCircle,
  Image as ImageIcon,
  Languages,
  Layers,
  Lock,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  MoreHorizontal,
  Play,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import {
  aiTutorService,
  buildLessonCurriculumBoard,
  buildLessonDefaultScenes,
  buildTutorContextSnapshot,
  TutorApiError,
  TutorStatusInfo,
} from '../../services/aiTutorService';
import {
  computeProgressiveRevealState,
  extractSpokenSentencePlan,
  getBoardVisualSteps,
  getSpeechLocale,
  isSpeechRecognitionSupported,
  unlockAudioPlayback,
  VoicePlaybackStatus,
} from '../../services/voiceTeacherService';
import type {
  ImageProviderChoice,
  ImageQualityMode,
  LearningBoardData,
  LearningLanguage,
  Lesson,
  LessonEvaluationResult,
  MentorChatMessage,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
  VideoLessonScene,
} from '../../types/skillquest';
import { XpProgressTrack } from '../gamification/XpProgressTrack';
import { KitCircularProgress } from '../ui/AssetKitPrimitives';
import { SkillQuestLogo } from '../ui/SkillQuestLogo';
import { AiTeacherCharacter, TeacherCharacterState } from './AiTeacherCharacter';
import { SyncedSubtitleBar } from './SyncedSubtitleBar';
import { UiKitIcon, UiKitStarRating } from './UiKitIcon';
import { VideoSceneStage } from './VideoSceneStage';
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
  frTitle: string;
  enSub: string;
  arSub: string;
  frSub: string;
}[] = [
  {
    id: 'understand',
    enTitle: 'Understand',
    arTitle: 'الفهم الأساسي',
    frTitle: 'Comprendre',
    enSub: 'Core mental model',
    arSub: 'الفكرة الجوهرية للدرس',
    frSub: 'Modèle mental clé',
  },
  {
    id: 'explore',
    enTitle: 'Explore',
    arTitle: 'الاستكشاف البصري',
    frTitle: 'Explorer',
    enSub: 'Interactive scenes & visuals',
    arSub: 'مشاهد ومخططات تفاعلية',
    frSub: 'Scènes et schémas visuels',
  },
  {
    id: 'practice',
    enTitle: 'Practice',
    arTitle: 'التطبيق العملي',
    frTitle: 'Pratiquer',
    enSub: 'Hands-on exercise',
    arSub: 'تنفيذ التمرين التطبيقي',
    frSub: 'Exercice guidé',
  },
  {
    id: 'evaluate',
    enTitle: 'Evaluate',
    arTitle: 'التقييم الذكي',
    frTitle: 'Évaluer',
    enSub: 'Check your understanding',
    arSub: 'مراجعة الإجابة وكشف الفجوات',
    frSub: 'Vérifier vos acquis',
  },
  {
    id: 'apply',
    enTitle: 'Apply',
    arTitle: 'التثبيت والتوسع',
    frTitle: 'Appliquer',
    enSub: 'Refine & real-world transfer',
    arSub: 'تطبيق عملي متقدم',
    frSub: 'Cas concret réel',
  },
  {
    id: 'reflect',
    enTitle: 'Reflect',
    arTitle: 'الإتمام والانتقال',
    frTitle: 'Réfléchir',
    enSub: 'Key takeaways & next step',
    arSub: 'الخلاصة وفتح الدرس التالي',
    frSub: 'Bilan et suite',
  },
];

function getStepOrderIndex(stage: TeachingCycleStage): number {
  if (stage === 'improve') return 3;
  const idx = LEARNING_STEPS.findIndex((s) => s.id === stage);
  return idx >= 0 ? idx : 0;
}

const DEFAULT_MIC_LEVELS = [0.28, 0.55, 0.85, 0.48, 0.92, 0.64, 0.78, 0.42, 0.68, 0.34];

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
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
  const isFr = preferredLanguage === 'fr';
  const dir = isAr ? 'rtl' : 'ltr';
  const tr = useCallback(
    (en: string, ar: string, fr: string) => (isAr ? ar : isFr ? fr : en),
    [isAr, isFr]
  );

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
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [imageQuality, setImageQuality] = useState<ImageQualityMode>('lite');
  const [imageProviderChoice, setImageProviderChoice] = useState<ImageProviderChoice>('auto');
  const [generateImageSignal, setGenerateImageSignal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  // Floating Drawers (keeps main stage clean & full-width)
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [introResolved, setIntroResolved] = useState(false);

  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const askInputRef = useRef<HTMLInputElement | null>(null);

  // Voice, Subtitle, Progressive Reveal & Character sync state
  const [autoVoice, setAutoVoice] = useState(true);
  const [autoPlayNonce, setAutoPlayNonce] = useState(1);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>('idle');
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);
  const [spokenSentenceCount, setSpokenSentenceCount] = useState(0);
  const [spokenSentencesList, setSpokenSentencesList] = useState<string[]>([]);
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

  // Voice Microphone Question (SpeechRecognition + MediaRecorder -> Gemini Transcribe fallback)
  const [isMicListening, setIsMicListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [micWaveLevels, setMicWaveLevels] = useState<number[]>(DEFAULT_MIC_LEVELS);
  const recognitionRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<BlobPart[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);
  const speechRecSupported = isSpeechRecognitionSupported();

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

  const defaultScenes = useMemo(
    () => buildLessonDefaultScenes(subSkill, lesson, preferredLanguage),
    [lesson, preferredLanguage, subSkill]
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

  const activeScenes: VideoLessonScene[] = useMemo(() => {
    const msgScenes = activeAssistantMsg?.scenes ?? activeVisualBoard.scenes;
    if (msgScenes && msgScenes.length > 0) return msgScenes;
    return defaultScenes;
  }, [activeAssistantMsg?.scenes, activeVisualBoard.scenes, defaultScenes]);

  const activeScene =
    activeScenes[Math.max(0, Math.min(activeScenes.length - 1, activeSceneIndex))] ??
    activeScenes[0];
  const nextScene = activeScenes[activeSceneIndex + 1] ?? null;

  const spokenSceneText = activeScene?.narration || activeAssistantMsg?.content || lesson.conceptSummary;
  const fullScriptMarkdown = activeAssistantMsg?.content || lesson.conceptSummary;
  const isLiveVisual = activeVisualBoard !== curriculumBoard;

  useEffect(() => {
    setActiveSceneIndex(0);
    setPlaybackRatio(0);
    setActiveSentenceIdx(-1);
    setActiveWordIndex(-1);
    setHasFinishedPlayback(false);
    setRevealAllOverride(false);
    setActiveInspectLabel(null);
  }, [activeAssistantMsg?.id, activeBeatIndex]);

  useEffect(() => {
    setPlaybackRatio(0);
    setActiveSentenceIdx(-1);
    setActiveWordIndex(-1);
    setHasFinishedPlayback(false);
    setRevealAllOverride(false);
  }, [activeSceneIndex]);

  const visualSteps = useMemo(
    () => getBoardVisualSteps(activeVisualBoard),
    [activeVisualBoard]
  );

  const sceneSentencePlan = useMemo(
    () => extractSpokenSentencePlan(spokenSceneText),
    [spokenSceneText]
  );

  const totalSentencesForScene = sceneSentencePlan.length;

  const activeSentenceText = useMemo(() => {
    if (activeSentenceIdx >= 0 && spokenSentencesList[activeSentenceIdx]) {
      return spokenSentencesList[activeSentenceIdx];
    }
    if (activeSentenceIdx >= 0 && sceneSentencePlan[activeSentenceIdx]?.text) {
      return sceneSentencePlan[activeSentenceIdx].text;
    }
    return sceneSentencePlan[0]?.text || activeScene?.narration || '';
  }, [activeScene?.narration, activeSentenceIdx, sceneSentencePlan, spokenSentencesList]);

  const effectiveRevealAll =
    revealAllOverride ||
    (!autoVoice && voiceStatus === 'idle' && playbackRatio <= 0 && !hasFinishedPlayback);

  const progressiveState = useMemo(
    () =>
      computeProgressiveRevealState({
        totalItems: visualSteps.length,
        activeSentenceIndex: activeSentenceIdx,
        totalSentences: spokenSentenceCount > 0 ? spokenSentenceCount : totalSentencesForScene,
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
      totalSentencesForScene,
      visualSteps.length,
      voiceStatus,
    ]
  );

  const pointingTarget = useMemo(() => {
    if (activeInspectLabel) return activeInspectLabel;
    if (progressiveState.activeIndex >= 0 && visualSteps[progressiveState.activeIndex]) {
      return visualSteps[progressiveState.activeIndex].label;
    }
    return activeScene?.keyword || null;
  }, [activeInspectLabel, activeScene?.keyword, progressiveState.activeIndex, visualSteps]);

  const characterCalloutText = useMemo(() => {
    if (isMicListening) {
      return tr(
        "I'm listening to your question...",
        'أنا أستمع لسؤالك الآن...',
        'Je vous écoute attentivement...'
      );
    }
    if (isTranscribing) {
      return tr(
        'Understanding your voice...',
        'جاري فهم رسالتك الصوتية...',
        'Analyse de votre message vocal...'
      );
    }
    if (isLoading || evalLoading) {
      return tr(
        'Preparing next visual scenes...',
        'أجهّز المشاهد والشرح التفاعلي...',
        'Préparation des scènes visuelles...'
      );
    }
    if (evalResult?.passed) {
      return tr(
        'Awesome mastery! Ready for the next lesson.',
        'أحسنت! يمكنك الآن الانتقال للدرس التالي.',
        'Bravo ! Votre maîtrise est validée.'
      );
    }
    if (evalResult && !evalResult.passed) {
      return tr(
        "Let's clarify that step together and retry.",
        'لنراجع هذه النقطة معاً ثم نعيد المحاولة.',
        'Revoyons ce point ensemble.'
      );
    }
    if (activeScene?.title) {
      return activeScene.title;
    }
    return lesson.title;
  }, [
    activeScene?.title,
    evalLoading,
    evalResult,
    isLoading,
    isMicListening,
    isTranscribing,
    lesson.title,
    tr,
  ]);

  const teacherState: TeacherCharacterState = useMemo(() => {
    if (isMicListening) return 'listening';
    if (isLoading || evalLoading || isTranscribing) return 'thinking';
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
    isTranscribing,
    phase,
    pointingTarget,
    voiceStatus,
  ]);

  const lessonProgressPct = Math.round((lesson.order / Math.max(1, totalLessonsCount)) * 100);

  // Sync native fullscreen listener & Escape/outside-click dismissal for menus/drawers
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (moreActionsOpen) {
        setMoreActionsOpen(false);
        return;
      }
      if (askDrawerOpen) {
        setAskDrawerOpen(false);
        return;
      }
      if (toolsDrawerOpen) {
        setToolsDrawerOpen(false);
        return;
      }
      if (isCssFullscreen) {
        setIsCssFullscreen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        moreActionsOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreActionsOpen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [askDrawerOpen, isCssFullscreen, moreActionsOpen, toolsDrawerOpen]);

  useEffect(() => {
    if (!askDrawerOpen) return;
    const timer = window.setTimeout(() => {
      askInputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [askDrawerOpen]);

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
        // iFrame permissions may block native fullscreen — fall back to CSS overlay
      }
    }
    setIsCssFullscreen(true);
  }, [isFullscreenActive]);

  const stopMicAnalyser = useCallback(() => {
    if (micRafRef.current !== null) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      void micAudioCtxRef.current.close().catch(() => undefined);
      micAudioCtxRef.current = null;
    }
    setMicWaveLevels(DEFAULT_MIC_LEVELS);
  }, []);

  const stopMicIfActive = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop?.();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    stopMicAnalyser();
    setIsMicListening(false);
  }, [stopMicAnalyser]);

  useEffect(() => {
    return () => {
      stopMicIfActive();
    };
  }, [stopMicIfActive]);

  const startLiveMicWaveformFromStream = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      micAudioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 32;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!micAudioCtxRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from({ length: 10 }, (_, idx) => {
          const val = dataArray[idx % dataArray.length] ?? 40;
          return Math.max(0.22, Math.min(1, val / 180));
        });
        setMicWaveLevels(bars);
        micRafRef.current = window.requestAnimationFrame(tick);
      };
      micRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // Animated waveform fallback
    }
  }, []);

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
          scenes: response.scenes,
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
        setActiveSceneIndex(0);
        setAutoPlayNonce((n) => n + 1);
      } catch (err: unknown) {
        if (err instanceof TutorApiError) {
          setErrorBanner(err.message);
        } else {
          setErrorBanner(
            lang === 'ar'
              ? 'تعذّر الاتصال بالمدرّس الذكي حالياً.'
              : lang === 'fr'
                ? 'Impossible de joindre le Professeur IA pour le moment.'
                : 'Unable to reach the AI Mentor service right now.'
          );
        }
      } finally {
        setIsLoading(false);
        if (options?.isAutoIntro) {
          setIntroResolved(true);
        }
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

  // Automatically greet and start video-style teaching when entering a lesson or switching language
  useEffect(() => {
    const key = `${lesson.id}::${preferredLanguage}`;
    if (initKeyRef.current === key) return;
    initKeyRef.current = key;

    stopMicIfActive();
    setPhase('explain');
    setCycleStage('understand');
    setMessages([]);
    setIntroResolved(false);
    setAskDrawerOpen(false);
    setMoreActionsOpen(false);
    setActiveBeatIndex(0);
    setActiveSceneIndex(0);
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
    void aiTutorService
      .checkStatus()
      .then((info) => {
        if (cancelled) return;
        setStatusInfo(info);
        if (info.available) {
          const firstName = profile.displayName.split(' ')[0] || 'Learner';
          const introPrompt =
            preferredLanguage === 'ar'
              ? `رحّب بالمتعلم ${firstName} في الدرس ${lesson.order}: "${lesson.title}" ضمن مهارة ${subSkill.name} (${moduleTitle})، وقسّم الشرح إلى مشاهد فيديو تعليمية متسلسلة مع رسوم ومخطط بصري واضح.`
              : preferredLanguage === 'fr'
                ? `Souhaite la bienvenue à ${firstName} dans la leçon ${lesson.order} : « ${lesson.title} » (${subSkill.name}), et structure l’explication en scènes vidéo progressives avec schéma visuel.`
                : `Welcome ${firstName} to Lesson ${lesson.order}: "${lesson.title}" in ${subSkill.name} (${moduleTitle}), structured into progressive explainer video scenes with clear visual diagrams.`;
          void sendToTeacher(introPrompt, 'introduce-lesson', {
            isAutoIntro: true,
            langOverride: preferredLanguage,
          });
        } else {
          setIntroResolved(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIntroResolved(true);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, preferredLanguage]);

  const handleToggleMic = async () => {
    setMicNotice(null);
    unlockAudioPlayback();

    if (isMicListening) {
      stopMicIfActive();
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }

    // Prefer native live SpeechRecognition when available, with MediaRecorder + Gemini Transcribe fallback
    if (speechRecSupported) {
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
      if (RecognitionCtor) {
        try {
          const recognition = new RecognitionCtor();
          recognition.lang = getSpeechLocale(preferredLanguage);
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
            stopMicAnalyser();
            setIsMicListening(false);
            recognitionRef.current = null;
            if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
              setMicNotice(
                tr(
                  'Microphone permission denied. Allow mic access or type your question.',
                  'يرجى السماح بصلاحية الميكروفون للتحدث مع المدرس.',
                  'Accès au microphone refusé.'
                )
              );
            } else if (ev.error && ev.error !== 'aborted') {
              setMicNotice(
                tr(
                  'Could not hear clearly. Try speaking again or type your question.',
                  'لم يتم التقاط صوت واضح. جرّب مجدداً أو اكتب سؤالك.',
                  'Audio peu clair. Réessayez ou tapez votre question.'
                )
              );
            }
          };

          recognition.onend = () => {
            stopMicAnalyser();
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

          if (navigator.mediaDevices?.getUserMedia) {
            void navigator.mediaDevices
              .getUserMedia({ audio: true })
              .then((stream) => {
                micStreamRef.current = stream;
                startLiveMicWaveformFromStream(stream);
              })
              .catch(() => undefined);
          }
          return;
        } catch {
          // Fall through to MediaRecorder + Gemini Transcribe
        }
      }
    }

    // MediaRecorder + server-side gemini-3.5-transcribe fallback
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== 'undefined'
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        startLiveMicWaveformFromStream(stream);
        mediaChunksRef.current = [];

        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            mediaChunksRef.current.push(ev.data);
          }
        };
        recorder.onstop = async () => {
          const blob = new Blob(mediaChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          mediaChunksRef.current = [];
          stopMicAnalyser();
          setIsMicListening(false);

          if (blob.size < 400) return;
          setIsTranscribing(true);
          try {
            const base64 = await blobToBase64(blob);
            const res = await aiTutorService.transcribeAudio({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              language: preferredLanguage,
            });
            if (res.transcript.trim()) {
              setInputValue(res.transcript.trim());
              void sendToTeacher(res.transcript.trim(), 'teach-me');
            }
          } catch {
            setMicNotice(
              tr(
                'Could not transcribe voice clip. Try typing your question.',
                'تعذّر تحويل الصوت إلى نص. يمكنك كتابة سؤالك أدناه.',
                'Transcription impossible. Saisissez votre question ci-dessous.'
              )
            );
          } finally {
            setIsTranscribing(false);
          }
        };

        setIsMicListening(true);
        recorder.start();
        return;
      } catch {
        stopMicAnalyser();
      }
    }

    setMicNotice(
      tr(
        'Microphone is unavailable in this browser — type your question below.',
        'الميكروفون غير متاح في هذا المتصفح — يمكنك كتابة سؤالك أدناه.',
        'Le microphone n’est pas disponible — saisissez votre question ci-dessous.'
      )
    );
  };

  const handleSelectScene = useCallback((idx: number) => {
    unlockAudioPlayback();
    setActiveSceneIndex(idx);
    setAutoPlayNonce((n) => n + 1);
  }, []);

  const handleUnderstoodNextScene = useCallback(() => {
    unlockAudioPlayback();
    if (activeSceneIndex + 1 < activeScenes.length) {
      setCycleStage('explore');
      setActiveSceneIndex((prev) => prev + 1);
      setAutoPlayNonce((n) => n + 1);
    } else {
      setCycleStage('practice');
      setPhase('practice');
    }
  }, [activeSceneIndex, activeScenes.length]);

  const handleSceneAudioFinished = useCallback(() => {
    setPlaybackRatio(1);
    setHasFinishedPlayback(true);
    // Auto-advance seamlessly to the next video scene while playing
    if (autoVoice && activeSceneIndex + 1 < activeScenes.length) {
      window.setTimeout(() => {
        setCycleStage('explore');
        setActiveSceneIndex((prev) =>
          prev + 1 < activeScenes.length ? prev + 1 : prev
        );
        setAutoPlayNonce((n) => n + 1);
      }, 650);
    }
  }, [activeSceneIndex, activeScenes.length, autoVoice]);

  const handleInspectVisualElement = (label: string, detail?: string) => {
    setActiveInspectLabel(label);
    const prompt = tr(
      `Zoom in and explain "${label}"${detail ? ` (${detail})` : ''} from this diagram with a clear practical example.`,
      `اشرح لي العنصر "${label}"${detail ? ` (${detail})` : ''} في هذا المخطط بمثال عملي مبسط.`,
      `Zoome sur « ${label} »${detail ? ` (${detail})` : ''} dans ce schéma et explique-le avec un exemple concret.`
    );
    void sendToTeacher(prompt, 'explain-this');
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
    const kindPrompts: Record<typeof nextKind, { en: string; ar: string; fr: string }> = {
      flowchart: {
        en: `Draw a clear step-by-step flowchart showing how "${lesson.title}" works.`,
        ar: `أنشئ مخططاً انسيابياً واضحاً يوضح آلية عمل "${lesson.title}" خطوة بخطوة.`,
        fr: `Trace un organigramme illustrant « ${lesson.title} ».`,
      },
      decision: {
        en: `Build a branching decision tree (Start -> Condition? -> Yes/No -> Result) for "${lesson.title}".`,
        ar: `أنشئ شجرة قرار منطقية توضح أهم القرارات في "${lesson.title}".`,
        fr: `Construis un arbre de décision pour « ${lesson.title} ».`,
      },
      concept_map: {
        en: `Build a visual concept map connecting the key ideas in "${lesson.title}".`,
        ar: `أنشئ خريطة مفاهيم تربط الأفكار الأساسية في "${lesson.title}".`,
        fr: `Crée une carte conceptuelle pour « ${lesson.title} ».`,
      },
      timeline: {
        en: `Show a milestone timeline of stages for "${lesson.title}".`,
        ar: `اعرض خطاً زمنياً لمراحل وتطور "${lesson.title}".`,
        fr: `Affiche une chronologie pour « ${lesson.title} ».`,
      },
      chart: {
        en: `Create a quantitative bar and trend chart visualizing "${lesson.title}".`,
        ar: `أنشئ رسماً بيانياً مقارناً مع خط اتجاه يوضح "${lesson.title}".`,
        fr: `Génère un graphique en barres avec courbe de tendance pour « ${lesson.title} ».`,
      },
    };
    void sendToTeacher(kindPrompts[nextKind][preferredLanguage], 'explain-this');
  };

  const isQuizCorrect = quizChecked && selectedQuizOption === lesson.quiz.correctIndex;

  const handleEvaluateExercise = async () => {
    const trimmed = practiceNotes.trim();
    if (trimmed.length < 10) {
      setEvalError(
        tr(
          'Write a real exercise response (at least 10 characters) before submitting for AI evaluation.',
          'اكتب إجابتك الفعلية للتمرين (10 أحرف على الأقل) قبل إرسالها للمراجعة.',
          'Rédigez une vraie réponse pratique (au moins 10 caractères) avant l’évaluation IA.'
        )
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
          tr(
            'Unable to evaluate your submission right now.',
            'تعذّر تقييم الإجابة الآن. حاول مجدداً.',
            'Impossible d’évaluer votre réponse pour le moment.'
          )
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

    const prompt = tr(
      `I struggled with this exercise (${gapContext}). Re-explain the concept simply with a visual comparison showing how to fix it.`,
      `واجهت صعوبة في التمرين (${gapContext}). أعد شرح المفهوم بأسلوب أبسط مع مخطط يوضح التصحيح.`,
      `J’ai eu des difficultés sur cet exercice (${gapContext}). Réexplique le concept simplement avec un schéma comparatif.`
    );

    setPhase('explain');
    void sendToTeacher(prompt, 're-explain-gap');
  };

  const isNextUnlocked = isLessonCompleted || Boolean(evalResult?.passed);

  const handleCompleteAndAdvance = () => {
    if (!isNextUnlocked) {
      showToast(
        tr(
          'Pass the practice evaluation first',
          'أكمل التقييم أولاً',
          'Validez d’abord l’évaluation pratique'
        ),
        tr(
          'Submit your exercise response for AI review to unlock the next lesson.',
          'أرسل إجابتك للمدرس الذكي للحصول على التقييم وفتح الدرس التالي.',
          'Soumettez votre réponse à l’IA pour débloquer la leçon suivante.'
        ),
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

  const currentStepIdx = getStepOrderIndex(cycleStage);
  const isFinalScene = activeSceneIndex >= activeScenes.length - 1;

  const renderSceneDotsPill = (compactMobile = false) => (
    <div
      className={`items-center gap-2 rounded-full border border-[#8B5CF6]/40 bg-[#0A0F24]/95 px-2.5 py-1 shadow-[0_6px_20px_-8px_rgba(139,92,246,0.5)] ${
        compactMobile ? 'flex sm:hidden w-full justify-between' : 'hidden sm:inline-flex'
      }`}
    >
      <button
        type="button"
        disabled={activeSceneIndex <= 0}
        onClick={() => handleSelectScene(Math.max(0, activeSceneIndex - 1))}
        aria-label={tr('Previous scene', 'المشهد السابق', 'Scène précédente')}
        className="w-7 h-7 rounded-full border border-white/10 bg-[#121936] text-[#D1D5DB] hover:text-white flex items-center justify-center disabled:opacity-35 shrink-0"
      >
        <ChevronLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
      </button>

      <div className="flex items-center gap-2 px-1">
        <div className="flex items-center gap-1.5">
          {activeScenes.map((sc, idx) => {
            const active = idx === activeSceneIndex;
            const done = idx < activeSceneIndex;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScene(idx)}
                aria-label={sc.title}
                title={sc.title}
                className={`h-2 rounded-full transition-all ${
                  active
                    ? 'w-5 bg-white shadow-[0_0_10px_rgba(56,189,248,0.85)]'
                    : done
                      ? 'w-2 bg-[#8B5CF6]'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono-num text-[11px] font-semibold text-[#E5E7EB] whitespace-nowrap tabular-nums">
          {tr(
            `Scene ${activeSceneIndex + 1} of ${activeScenes.length}`,
            `المشهد ${activeSceneIndex + 1} من ${activeScenes.length}`,
            `Scène ${activeSceneIndex + 1} / ${activeScenes.length}`
          )}
        </span>
      </div>

      <button
        type="button"
        disabled={activeSceneIndex >= activeScenes.length - 1}
        onClick={() => handleSelectScene(Math.min(activeScenes.length - 1, activeSceneIndex + 1))}
        aria-label={tr('Next scene', 'المشهد التالي', 'Scène suivante')}
        className="w-7 h-7 rounded-full border border-white/10 bg-[#121936] text-[#D1D5DB] hover:text-white flex items-center justify-center disabled:opacity-35 shrink-0"
      >
        <ChevronRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );

  const renderBottomDockActions = () => (
    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full lg:w-auto">
      {/* Quick Teacher Action Buttons — always show concise readable labels */}
      <button
        type="button"
        onClick={() => setAskDrawerOpen((prev) => !prev)}
        title={tr('Ask AI Teacher', 'اسأل المدرس', 'Demander au prof')}
        className={`min-h-[42px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
          askDrawerOpen || isMicListening
            ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#E0F2FE]'
            : 'border-[#8B5CF6]/40 bg-[#121936] hover:border-[#B6F36A]/60 text-[#E5E7EB] hover:text-[#B6F36A]'
        }`}
      >
        <MessageSquare className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
        <span>{tr('Ask Teacher', 'اسأل المدرس', 'Question')}</span>
      </button>

      <button
        type="button"
        disabled={isLoading}
        onClick={() =>
          void sendToTeacher(
            tr(
              `Give me a concrete real-world example demonstrating "${lesson.title}".`,
              `أعطني مثالاً عملياً واقعياً يوضح "${lesson.title}".`,
              `Donne-moi un exemple concret illustrant « ${lesson.title} ».`
            ),
            'teach-me'
          )
        }
        title={tr('Real Example', 'أعطني مثالاً', 'Exemple concret')}
        className="min-h-[42px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#8B5CF6]/40 bg-[#121936] hover:border-[#B6F36A]/60 text-[11px] font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
      >
        <Code2 className="w-4 h-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
        <span>{tr('Example', 'مثال عملي', 'Exemple')}</span>
      </button>

      <button
        type="button"
        disabled={isLoading}
        onClick={() =>
          void sendToTeacher(
            tr(
              `Explain "${lesson.title}" much more simply using an everyday analogy.`,
              `اشرح "${lesson.title}" بأسلوب أبسط وتشبيه يومي واضح.`,
              `Explique « ${lesson.title} » plus simplement avec une analogie.`
            ),
            'explain-this'
          )
        }
        title={tr('Explain Simpler', 'اشرح أبسط', 'Plus simple')}
        className="min-h-[42px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#8B5CF6]/40 bg-[#121936] hover:border-[#B6F36A]/60 text-[11px] font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4 text-[#E879F9] shrink-0" aria-hidden="true" />
        <span>{tr('Simpler', 'اشرح أبسط', 'Simple')}</span>
      </button>

      <button
        type="button"
        onClick={() => setGenerateImageSignal((s) => s + 1)}
        title={tr('Illustrate Scene', 'رسم توضيحي', 'Illustrer')}
        className="min-h-[42px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#8B5CF6]/40 bg-[#121936] hover:border-[#B6F36A]/60 text-[11px] font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
      >
        <ImageIcon className="w-4 h-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
        <span>{tr('Illustrate', 'رسم توضيحي', 'Image')}</span>
      </button>

      {/* Overflow Menu for Test Me & New Diagram */}
      <div ref={moreMenuRef} className="relative">
        <button
          type="button"
          onClick={() => setMoreActionsOpen((prev) => !prev)}
          aria-expanded={moreActionsOpen}
          aria-label={tr('More learning actions', 'أدوات إضافية', 'Plus d’actions')}
          className="min-h-[42px] sm:min-h-[38px] min-w-[42px] sm:min-w-[38px] px-2 py-1.5 rounded-xl border border-white/10 bg-[#121936] hover:border-[#8B5CF6]/60 text-[#DDD6FE] inline-flex items-center justify-center transition-colors"
        >
          <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>

        {moreActionsOpen && (
          <div
            className={`absolute bottom-12 ${
              isAr ? 'left-0' : 'right-0'
            } z-40 w-48 rounded-2xl border border-[#8B5CF6]/50 bg-[#0B1026]/98 p-1.5 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl space-y-1`}
          >
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setMoreActionsOpen(false);
                handleCycleAnotherDiagram();
              }}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-start text-xs font-semibold text-[#E5E7EB] hover:bg-[#8B5CF6]/20 hover:text-[#B6F36A] flex items-center gap-2"
            >
              <Layers className="w-3.5 h-3.5 text-[#C4B5FD]" />
              <span>{tr('New Diagram', 'مخطط آخر', 'Autre schéma')}</span>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setMoreActionsOpen(false);
                void sendToTeacher(
                  tr(
                    `Test my understanding of "${lesson.title}" with one short question.`,
                    `اختبر فهمي بسؤال قصير حول "${lesson.title}".`,
                    `Teste ma compréhension de « ${lesson.title} » avec une question.`
                  ),
                  'test-knowledge'
                );
              }}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-start text-xs font-semibold text-[#D9F99D] hover:bg-[#B6F36A]/15 flex items-center gap-2"
            >
              <Target className="w-3.5 h-3.5 text-[#B6F36A]" />
              <span>{tr('Test Me', 'اختبر فهمي', 'Tester')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Previous Scene Pill */}
      <button
        type="button"
        disabled={activeSceneIndex <= 0}
        onClick={() => handleSelectScene(Math.max(0, activeSceneIndex - 1))}
        aria-label={tr('Previous scene', 'المشهد السابق', 'Scène précédente')}
        className="min-h-[42px] sm:min-h-[38px] min-w-[40px] px-2.5 py-1.5 rounded-full border border-white/15 bg-[#121936] hover:border-[#8B5CF6]/60 text-[#E5E7EB] disabled:opacity-35 inline-flex items-center justify-center transition-colors"
      >
        <ChevronLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
      </button>

      {/* Primary Neon-Lime Next / Start Practice CTA */}
      <button
        type="button"
        onClick={handleUnderstoodNextScene}
        className="min-h-[44px] sm:min-h-[40px] px-4 py-1.5 rounded-full bg-[#B6F36A] hover:bg-[#a6e755] text-[#0B0F1E] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_0_22px_-4px_rgba(182,243,106,0.85)] transition-all whitespace-nowrap shrink-0"
      >
        <span>
          {isFinalScene
            ? tr('Practice', 'ابدأ التمرين', 'Pratique')
            : tr('Next', 'التالي', 'Suivant')}
        </span>
        <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );

  return (
    <div
      dir={dir}
      className="relative w-full max-w-[1520px] mx-auto px-2.5 sm:px-5 lg:px-7 py-3 sm:py-4 space-y-3"
    >
      {/* A. Minimal Classroom Top Bar */}
      <header className="space-y-2">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onExitToSyllabus}
              aria-label={tr('Back to syllabus', 'العودة للمنهج', 'Retour au programme')}
              className="sq-glass-btn min-h-[38px] px-2.5 sm:px-3 py-1 rounded-xl text-xs font-semibold text-[#E5E7EB] hover:text-[#B6F36A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
              <span className="hidden md:inline">{tr('Syllabus', 'المنهج', 'Programme')}</span>
            </button>

            <span className="hidden lg:inline-flex items-center shrink-0">
              <SkillQuestLogo variant="horizontal" size="sm" />
            </span>
            <span className="inline-flex lg:hidden items-center shrink-0">
              <SkillQuestLogo variant="icon-only" size="sm" />
            </span>

            <div className="min-w-0 flex items-center gap-1.5 text-xs sm:text-sm">
              <span className="truncate font-semibold text-[#C4B5FD] hidden sm:inline">
                {subSkill.name}
              </span>
              <span aria-hidden="true" className="text-[#6B7280] hidden sm:inline">
                ›
              </span>
              <span className="truncate font-bold text-[#F3F4F6] max-w-[145px] sm:max-w-[260px] lg:max-w-none">
                {lesson.title}
              </span>
              <span className="font-mono-num text-[11px] font-bold text-[#B6F36A] whitespace-nowrap shrink-0">
                · {tr(`L${lesson.order}`, `د${lesson.order}`, `L${lesson.order}`)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Streak & XP Chips (using extracted asset badges) */}
            <div className="hidden xl:inline-flex items-center gap-1.5 me-1">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-[#12162E] px-2.5 py-1 text-[11px] font-mono-num font-bold text-[#FDE68A] tabular-nums">
                <UiKitIcon name="badge-flame" size="xs" glow="gold" />
                <span>{profile.streakDays}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#12162E] px-2.5 py-1 text-[11px] font-mono-num font-bold text-[#DDD6FE] tabular-nums">
                <UiKitIcon name="badge-xp" size="xs" glow="purple" />
                <span>{profile.xp.toLocaleString()} XP</span>
              </span>
            </div>
            {/* Scene Progress Pill (Desktop & Tablet) */}
            {phase === 'explain' && renderSceneDotsPill(false)}

            {/* Compact Stage Switcher: Visual | Practice */}
            <div
              role="tablist"
              aria-label="Lesson Theater Stage"
              className="inline-flex items-center rounded-full border border-white/10 bg-[#080C1B] p-0.5 gap-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={phase === 'explain'}
                onClick={() => setPhase('explain')}
                className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  phase === 'explain'
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{tr('Lesson', 'الدرس', 'Cours')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={phase === 'practice'}
                onClick={() => {
                  setCycleStage('practice');
                  setPhase('practice');
                }}
                className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  phase === 'practice'
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                <Target className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Practice', 'التمرين', 'Pratique')}</span>
              </button>
            </div>

            {/* Tools & Progress Floating Drawer Trigger */}
            <button
              type="button"
              onClick={() => setToolsDrawerOpen((prev) => !prev)}
              aria-expanded={toolsDrawerOpen}
              title={tr('Lesson steps & settings', 'المراحل والإعدادات', 'Étapes & outils')}
              className={`min-h-[36px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                toolsDrawerOpen
                  ? 'border-[#B6F36A]/65 bg-[#B6F36A]/15 text-[#B6F36A]'
                  : 'border-white/15 bg-[#0E142D] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">
                {tr('Steps & Tools', 'المراحل والأدوات', 'Outils')}
              </span>
            </button>

            {/* Fullscreen Button */}
            {phase === 'explain' && (
              <button
                type="button"
                onClick={() => void handleToggleFullscreen()}
                aria-label={isFullscreenActive ? 'Exit fullscreen classroom' : 'Fullscreen classroom'}
                title={tr('Fullscreen', 'ملء الشاشة', 'Plein écran')}
                className={`min-h-[36px] min-w-[36px] rounded-full border inline-flex items-center justify-center transition-colors ${
                  isFullscreenActive
                    ? 'border-[#B6F36A]/60 bg-[#B6F36A]/15 text-[#B6F36A]'
                    : 'border-white/15 bg-[#0E142D] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
                }`}
              >
                {isFullscreenActive ? (
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Compact Scene Progress Row */}
        {phase === 'explain' && renderSceneDotsPill(true)}
      </header>

      {/* B. FULL-WIDTH EDUCATIONAL WORKSPACE (NO Permanent Right Rail) */}
      <main className="w-full space-y-3 min-w-0">
        {phase === 'explain' ? (
          <section
            ref={visualStageRef}
            aria-label="Unified Video Teaching Stage"
            className={`space-y-3 ${
              isCssFullscreen
                ? 'fixed inset-0 z-50 bg-[#070A16] p-3 sm:p-6 overflow-y-auto flex flex-col justify-between'
                : isNativeFullscreen
                  ? 'bg-[#070A16] p-3 sm:p-6 overflow-y-auto flex flex-col justify-between'
                  : ''
            }`}
          >
            {errorBanner && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/45 bg-amber-500/10 p-3 flex items-start justify-between gap-3 text-xs text-amber-100"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>{errorBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void sendToTeacher(
                      tr(
                        `Introduce Lesson "${lesson.title}" clearly.`,
                        `اشرح لي الدرس "${lesson.title}" بوضوح.`,
                        `Présente clairement la leçon « ${lesson.title} ».`
                      ),
                      'introduce-lesson',
                      { isAutoIntro: assistantMessages.length === 0 }
                    )
                  }
                  className="text-[11px] font-semibold text-[#B6F36A] hover:underline shrink-0"
                >
                  {tr('Retry', 'إعادة المحاولة', 'Réessayer')}
                </button>
              </div>
            )}

            {isLoading && assistantMessages.length === 0 && (
              <div
                aria-live="polite"
                className="rounded-xl border border-[#8B5CF6]/45 bg-[#12183A]/90 px-3.5 py-2 flex items-center gap-2.5 text-xs text-[#DDD6FE]"
              >
                <Compass className="w-4 h-4 animate-spin text-[#B6F36A] shrink-0" aria-hidden="true" />
                <span>
                  {tr(
                    'Preparing live AI scenes & voice narration...',
                    'جاري تحضير مشاهد الدرس التفاعلية وصوت المدرس الذكي...',
                    'Préparation des scènes IA et de la narration vocale...'
                  )}
                </span>
              </div>
            )}

            {/* 1. Spacious Cosmic Lesson Stage */}
            <VideoSceneStage
              scenes={activeScenes}
              activeSceneIndex={activeSceneIndex}
              onSelectScene={handleSelectScene}
              onUnderstoodNext={handleUnderstoodNextScene}
              isFinalScene={isFinalScene}
              board={activeVisualBoard}
              isLiveAiBoard={isLiveVisual}
              language={preferredLanguage}
              categoryId={subSkill.categoryId}
              imageQuality={imageQuality}
              onChangeImageQuality={setImageQuality}
              imageProviderChoice={imageProviderChoice}
              onChangeImageProviderChoice={setImageProviderChoice}
              generateImageSignal={generateImageSignal}
              hideSceneNavigationFooter={true}
              activeSentenceText={activeSentenceText}
              teacherState={teacherState}
              teacherCallout={characterCalloutText}
              pointingTarget={pointingTarget}
              playbackRatio={playbackRatio}
              isPlaying={voiceStatus === 'playing'}
              revealedCount={progressiveState.revealedCount}
              activeElementIndex={progressiveState.activeIndex}
              totalVisualSteps={visualSteps.length}
              revealAll={effectiveRevealAll}
              onToggleRevealAll={() => setRevealAllOverride((prev) => !prev)}
              activeInspectLabel={activeInspectLabel}
              onInspectElement={handleInspectVisualElement}
              onPracticePrompt={(p) => void sendToTeacher(p, 'test-knowledge')}
            />

            {/* 2. Expandable Live Captions & Full Script Drawer (shown when CC is toggled) */}
            {fullScriptOpen && (
              <div className="space-y-2">
                <SyncedSubtitleBar
                  markdown={spokenSceneText}
                  activeWordIndex={activeWordIndex}
                  language={preferredLanguage}
                  fullScriptOpen={fullScriptOpen}
                  hideInlineCcButton={true}
                  onToggleFullScript={() => setFullScriptOpen((prev) => !prev)}
                  onWordClick={(wIdx) => {
                    setHasFinishedPlayback(false);
                    setJumpWordReq({ wordIndex: wIdx, nonce: Date.now() });
                  }}
                  hint={activeAssistantMsg?.hint}
                />
                {fullScriptMarkdown !== spokenSceneText && (
                  <div className="rounded-2xl border border-white/10 bg-[#080C1B]/95 p-4 text-xs sm:text-sm text-[#E5E7EB] leading-relaxed whitespace-pre-line">
                    {fullScriptMarkdown}
                  </div>
                )}
              </div>
            )}

            {/* 3. Unified Bottom Control Dock (Player + Quick Actions + Prev/Next) */}
            <VoiceTeacherPlayer
              text={spokenSceneText}
              prefetchText={nextScene?.narration}
              language={preferredLanguage}
              autoPlay={autoVoice && introResolved}
              autoPlayNonce={autoPlayNonce}
              dockMode={true}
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
                setSpokenSentencesList(sList);
              }}
              onProgressChange={(ratio) => {
                setPlaybackRatio(ratio);
                if (ratio < 0.99) {
                  setHasFinishedPlayback(false);
                }
              }}
              onPlaybackFinished={handleSceneAudioFinished}
              onPlaybackStatusChange={setVoiceStatus}
              rightActions={renderBottomDockActions()}
            />
          </section>
        ) : (
          /* PRACTICE, HONEST AI EVALUATION & GAMIFIED REWARD CARD */
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <section className="xl:col-span-7 sq-kit-card rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-3 min-w-0">
                  <UiKitIcon name="icon-dumbbell" size="lg" glow="lime" />
                  <div className="min-w-0">
                    <p className="font-mono-num text-[11px] font-semibold text-[#B6F36A]">
                      {tr(
                        'Stage 2 · Practical Application',
                        'المرحلة الثانية · التطبيق والتقييم',
                        'Étape 2 · Application pratique'
                      )}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6]">
                      {lesson.exercise.title}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowExerciseHint((prev) => !prev)}
                  className="sq-glass-btn min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold text-[#C4B5FD] hover:text-[#B6F36A] inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {showExerciseHint
                      ? tr('Hide Hint', 'إخفاء التلميح', 'Masquer l’indice')
                      : tr('Show Hint', 'عرض تلميح', 'Afficher un indice')}
                  </span>
                </button>
              </div>

              <p className="text-sm text-[#D1D5DB] leading-relaxed">{lesson.exercise.prompt}</p>

              {showExerciseHint && (
                <div className="rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3.5 py-2.5 text-xs text-[#DDD6FE]">
                  <span className="font-semibold text-[#B6F36A]">
                    {tr('Hint: ', 'تلميح: ', 'Indice : ')}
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
                  {tr(
                    'Quick Comprehension Check:',
                    'تحقق سريع من الفهم:',
                    'Vérification rapide :'
                  )}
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
                  {tr(
                    'Write your practical solution here for AI Teacher review:',
                    'اكتب إجابتك العملية هنا ليراجعها المعلّم الذكي:',
                    'Rédigez votre réponse pratique ici pour l’évaluation du Professeur IA :'
                  )}
                </label>
                <textarea
                  id="theater-exercise-answer"
                  rows={5}
                  value={practiceNotes}
                  onChange={(e) => setPracticeNotes(e.target.value)}
                  placeholder={tr(
                    'Write your problem breakdown, solution steps, or code...',
                    'اكتب خطوات الحل، المثال، أو الكود الخاص بك...',
                    'Décrivez votre raisonnement, vos étapes ou votre code...'
                  )}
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
                  <span>
                    {tr(
                      'Back to Visual Stage',
                      'رجوع لعرض الدرس',
                      'Retour à la classe visuelle'
                    )}
                  </span>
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
                      ? tr(
                          'Reviewing Your Answer...',
                          'جاري مراجعة إجابتك...',
                          'Analyse de votre réponse...'
                        )
                      : tr(
                          'Submit for AI Review',
                          'أرسل الإجابة للتقييم',
                          'Soumettre à l’évaluation IA'
                        )}
                  </span>
                </button>
              </div>
            </section>

            {/* Evaluation Verdict & Gamified Medal + Stars Reward Card */}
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
                      {tr('AI Teacher Verdict', 'قرار المعلّم الذكي', 'Verdict du Professeur IA')}
                    </h3>
                    <p className="text-[11px] text-[#9CA3AF]">
                      {tr(
                        'Honest answer check before advancing',
                        'تقييم حقيقي لإجابتك قبل الانتقال',
                        'Vérification réelle avant de continuer'
                      )}
                    </p>
                  </div>
                </div>
                {evalResult && (
                  <span
                    className={`font-mono-num text-sm font-bold px-2.5 py-0.5 rounded-full border shrink-0 tabular-nums ${
                      evalResult.passed
                        ? 'border-[#B6F36A]/55 bg-[#B6F36A]/15 text-[#B6F36A]'
                        : 'border-amber-400/55 bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    {evalResult.score}%
                  </span>
                )}
              </div>

              {(evalResult?.passed || isLessonCompleted) && (
                <div className="rounded-2xl border border-[#FBBF24]/45 bg-gradient-to-br from-[#23194D]/95 via-[#17183B]/95 to-[#102624]/95 p-4 flex items-center justify-between gap-3 shadow-[0_12px_30px_-12px_rgba(251,191,36,0.4)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <UiKitIcon
                      name="medal-gold"
                      size="xl"
                      glow="gold"
                      alt={tr('Gold mastery medal', 'وسام الإتقان الذهبي', 'Médaille d’or')}
                    />
                    <div className="space-y-1.5 min-w-0">
                      <p className="font-display text-xs sm:text-sm font-extrabold text-[#FEF3C7]">
                        {tr(
                          'Mastery Reward Unlocked!',
                          'تم فتح مكافأة الإتقان!',
                          'Récompense de maîtrise débloquée !'
                        )}
                      </p>
                      <UiKitStarRating
                        score={evalResult?.score ?? profile.lessonQuizScores?.[lesson.id] ?? 100}
                        size="xs"
                      />
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#B6F36A]/55 bg-[#B6F36A]/20 text-[11px] font-mono-num font-extrabold text-[#D9F99D] tabular-nums">
                        <span>⚡ +{lesson.xpReward} XP</span>
                      </div>
                    </div>
                  </div>

                  <KitCircularProgress
                    percent={evalResult?.score ?? profile.lessonQuizScores?.[lesson.id] ?? 100}
                    size={56}
                    strokeWidth={5}
                  />
                </div>
              )}

              {!evalResult && !evalLoading && (
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {tr(
                    'Write your exercise solution and click Submit for AI Review. Your AI Teacher analyzes your real answer, explains mistakes, and unlocks the next lesson upon passing.',
                    'اكتب حل التمرين في المساحة المجاورة ثم أرسله. سيحلل المعلّم الذكي إجابتك، يوضح الأخطاء إن وجدت، ويفتح الدرس التالي عند النجاح.',
                    'Rédigez votre solution et cliquez sur Soumettre. Votre Professeur IA analyse votre vraie réponse, explique les erreurs et débloque la suite.'
                  )}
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
                          ? tr(
                              'Ready to Advance!',
                              'مستعد للانتقال للدرس التالي!',
                              'Prêt pour la suite !'
                            )
                          : tr(
                              'Needs Clarification Before Advancing',
                              'تحتاج إلى توضيح وتحسين قبل الانتقال',
                              'À clarifier avant de continuer'
                            )}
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
                        {tr('What You Got Right:', 'نقاط القوة:', 'Points forts :')}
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
                        {tr(
                          'Mistakes & Gaps Found:',
                          'الأخطاء أو النقاط الناقصة:',
                          'Points à corriger :'
                        )}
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
                      {tr('Guidance to Improve:', 'كيف تحسّن إجابتك:', 'Conseils d’amélioration :')}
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
                        {tr(
                          'Re-explain Missed Concept (Visual + Voice)',
                          'أعد شرح النقطة الغامضة بالصوت والرسم',
                          'Réexpliquer le point manqué (Visuel + Voix)'
                        )}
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
                        ? tr(
                            `Next: Lesson ${nextLesson.order}`,
                            `الانتقال للدرس ${nextLesson.order}`,
                            `Suivant : Leçon ${nextLesson.order}`
                          )
                        : tr(
                            `Complete (+${lesson.xpReward} XP) & Next Lesson`,
                            `اعتماد الدرس (+${lesson.xpReward} XP) والانتقال للتالي`,
                            `Valider (+${lesson.xpReward} XP) & Leçon suivante`
                          )
                      : tr(
                          `Complete Lesson (+${lesson.xpReward} XP)`,
                          `إتمام المسار (+${lesson.xpReward} XP)`,
                          `Terminer la leçon (+${lesson.xpReward} XP)`
                        )}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* C. Floating Ask AI Teacher Sheet (Voice Mic + Quick Question + Inline Q&A History) */}
      {askDrawerOpen && (
        <div
          role="dialog"
          aria-label={tr('Ask AI Teacher', 'اسأل المدرس الذكي', 'Demander au Professeur IA')}
          className="fixed inset-x-3 bottom-4 sm:bottom-6 sm:inset-x-auto sm:end-6 sm:w-[460px] z-50 rounded-3xl border border-[#8B5CF6]/55 bg-[#0B1026]/98 p-4 shadow-[0_24px_64px_-12px_rgba(139,92,246,0.75)] backdrop-blur-xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <UiKitIcon name="icon-brain" size="sm" glow="purple" />
              <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                {tr('Ask Your AI Teacher', 'اسأل مدرسك الذكي', 'Posez votre question')}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setAskDrawerOpen(false)}
              aria-label={tr('Close', 'إغلاق', 'Fermer')}
              className="w-8 h-8 rounded-full border border-white/10 bg-[#121936] text-[#9CA3AF] hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {messages.length > 1 && (
            <div className="max-h-48 overflow-y-auto space-y-2 pe-1">
              {messages.slice(-4).map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'ms-6 border border-[#38BDF8]/35 bg-[#0E1E3A] text-[#E0F2FE]'
                      : 'me-4 border border-[#8B5CF6]/35 bg-[#12183A]/90 text-[#E5E7EB]'
                  }`}
                >
                  <p className="text-[10px] font-semibold mb-0.5 text-[#C4B5FD]">
                    {msg.role === 'user'
                      ? tr('You', 'أنت', 'Vous')
                      : tr('AI Teacher', 'المدرس الذكي', 'Professeur IA')}
                  </p>
                  <p className="line-clamp-4 whitespace-pre-line">{msg.content}</p>
                </div>
              ))}
              {isLoading && (
                <div className="rounded-2xl px-3 py-2 text-xs border border-[#8B5CF6]/35 bg-[#12183A]/80 text-[#DDD6FE] inline-flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 animate-spin text-[#B6F36A]" aria-hidden="true" />
                  <span>{tr('Thinking & updating stage...', 'جاري التحضير وتحديث الشرح...', 'Réflexion en cours...')}</span>
                </div>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!inputValue.trim() || isLoading || isTranscribing) return;
              unlockAudioPlayback();
              void sendToTeacher(inputValue, 'teach-me');
            }}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => void handleToggleMic()}
              aria-label={
                isMicListening
                  ? tr('Stop microphone', 'إيقاف الميكروفون', 'Arrêter le micro')
                  : tr('Ask AI Teacher by voice', 'اسأل المدرس بالصوت', 'Poser une question à l’oral')
              }
              className={`min-h-[44px] min-w-[44px] px-3 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                isMicListening
                  ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8] shadow-[0_0_18px_-4px_rgba(56,189,248,0.8)]'
                  : 'border-[#8B5CF6]/35 bg-[#121933] hover:border-[#38BDF8]/60 text-[#DDD6FE]'
              }`}
            >
              {isMicListening ? (
                <MicOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {isMicListening && (
              <div
                aria-live="polite"
                className="min-h-[44px] px-3 rounded-full border border-[#38BDF8]/55 bg-[#0A1633] flex items-center gap-2 shrink-0"
              >
                <div aria-hidden="true" className="flex items-center gap-[2.5px] h-6">
                  {micWaveLevels.map((lvl, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${Math.max(5, Math.round(lvl * 22))}px` }}
                      className={`w-[2.5px] rounded-full transition-all duration-75 ${
                        idx % 2 === 0 ? 'bg-[#38BDF8]' : 'bg-[#B6F36A]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-[#7DD3FC] whitespace-nowrap">
                  {tr('Listening...', 'يستمع...', 'Écoute...')}
                </span>
              </div>
            )}

            <input
              ref={askInputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isMicListening
                  ? tr('Listening... speak your question', 'جاري الاستماع إلى صوتك...', 'Écoute...')
                  : isTranscribing
                    ? tr('Transcribing voice...', 'جاري تحويل صوتك...', 'Transcription...')
                    : tr(
                        `Ask about "${lesson.title}"...`,
                        `اسأل عن أي جزء من "${lesson.title}"...`,
                        `Question sur « ${lesson.title} »...`
                      )
              }
              aria-label="Ask your AI Teacher"
              className="flex-1 min-w-[160px] min-h-[44px] px-4 rounded-full border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
            />

            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading || isTranscribing}
              aria-label="Send question"
              className="sq-btn-primary min-h-[44px] min-w-[44px] px-4 rounded-full text-white flex items-center justify-center disabled:opacity-45 shrink-0"
            >
              <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          </form>

          {micNotice && <p className="text-xs text-amber-300 leading-snug">{micNotice}</p>}
        </div>
      )}

      {/* D. Floating Tools, Language & 6-Stage Learning Steps Drawer */}
      {toolsDrawerOpen && (
        <div
          role="dialog"
          aria-label={tr('Lesson steps and tools', 'مراحل الدرس والأدوات', 'Étapes et outils')}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={() => setToolsDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] h-full overflow-y-auto border-s border-[#8B5CF6]/40 bg-[#0A0F24]/98 p-5 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#B6F36A]" />
                <h2 className="font-display text-base font-bold text-[#F3F4F6]">
                  {tr('Steps & Classroom Tools', 'مراحل التعلّم والأدوات', 'Étapes & Outils')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setToolsDrawerOpen(false)}
                aria-label={tr('Close drawer', 'إغلاق', 'Fermer')}
                className="w-8 h-8 rounded-full border border-white/10 bg-[#121936] text-[#9CA3AF] hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Language + Auto-Voice Controls */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#C4B5FD]">
                {tr('Language & Voice', 'اللغة والصوت التلقائي', 'Langue & Voix')}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label={tr('Lesson language', 'لغة الدرس', 'Langue de la leçon')}
                  className="inline-flex items-center rounded-full border border-[#8B5CF6]/35 bg-[#080C1B] p-1 gap-1"
                >
                  <Languages className="w-3.5 h-3.5 text-[#C4B5FD] mx-1" aria-hidden="true" />
                  {(['en', 'ar', 'fr'] as const).map((langOpt) => (
                    <button
                      key={langOpt}
                      type="button"
                      onClick={() => setPreferredLanguage(langOpt)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all whitespace-nowrap ${
                        preferredLanguage === langOpt
                          ? 'bg-[#B6F36A] text-[#0B0F1E]'
                          : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                      }`}
                    >
                      {langOpt === 'ar' ? 'العربية' : langOpt === 'fr' ? 'FR' : 'EN'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    unlockAudioPlayback();
                    setAutoVoice((prev) => !prev);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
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
                  <span>
                    {autoVoice
                      ? tr('Auto Voice On', 'صوت تلقائي', 'Voix auto')
                      : tr('Muted', 'صامت', 'Muet')}
                  </span>
                </button>
              </div>
            </div>

            {/* Lesson Progress, Streak & XP */}
            <section className="rounded-2xl border border-white/10 bg-[#0E1530]/90 p-4 space-y-3">
              <div className="flex items-center gap-3.5">
                <KitCircularProgress percent={lessonProgressPct} size={52} strokeWidth={5} />
                <div className="min-w-0 space-y-1">
                  <p className="font-mono-num text-xs text-[#C4B5FD]">
                    {tr(
                      `Lesson ${lesson.order} of ${totalLessonsCount}`,
                      `الدرس ${lesson.order} من ${totalLessonsCount}`,
                      `Leçon ${lesson.order} sur ${totalLessonsCount}`
                    )}
                  </p>
                  <p className="text-xs font-semibold text-[#F3F4F6] truncate">{lesson.title}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-xl border border-white/10 bg-[#080C1B]/80 px-2.5 py-2 flex items-center gap-1.5">
                  <UiKitIcon name="badge-flame" size="sm" glow="gold" />
                  <div className="min-w-0">
                    <p className="font-mono-num text-xs font-bold text-[#FDE68A] tabular-nums">
                      {profile.streakDays}
                    </p>
                    <p className="text-[10px] text-[#9CA3AF] truncate">
                      {tr('Streak', 'سلسلة', 'Série')}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#080C1B]/80 px-2.5 py-2 flex items-center gap-1.5">
                  <UiKitIcon name="badge-xp" size="sm" glow="lime" />
                  <div className="min-w-0">
                    <p className="font-mono-num text-xs font-bold text-[#B6F36A] tabular-nums">
                      {profile.xp}
                    </p>
                    <p className="text-[10px] text-[#9CA3AF] truncate">XP</p>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#080C1B]/80 px-2.5 py-2 flex items-center gap-1.5">
                  <UiKitIcon name="badge-trophy" size="sm" glow="purple" />
                  <div className="min-w-0">
                    <p className="font-mono-num text-xs font-bold text-[#DDD6FE] tabular-nums">
                      Lv.{levelInfo.level}
                    </p>
                    <p className="text-[10px] text-[#9CA3AF] truncate">
                      {tr('Rank', 'المستوى', 'Niveau')}
                    </p>
                  </div>
                </div>
              </div>

              <XpProgressTrack
                variant="xp"
                percent={lessonProgressPct}
                currentValueLabel={`${(profile.completedLessonIds ?? []).length} ${tr('completed', 'مكتمل', 'terminées')}`}
                targetValueLabel={`+${lesson.xpReward} XP`}
              />
            </section>

            {/* 6-Stage Learning Steps */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {tr('Learning Steps', 'مراحل التعلّم', 'Étapes d’apprentissage')}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setToolsDrawerOpen(false);
                    openAiStudio({ subSkillId: subSkill.id, lessonId: lesson.id, mode: 'teach-me' });
                  }}
                  className="text-[11px] font-semibold text-[#C4B5FD] hover:text-[#B6F36A] whitespace-nowrap"
                >
                  {tr('AI Studio ↗', 'الاستوديو ↗', 'Studio IA ↗')}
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
                        setCycleStage(step.id);
                        setPhase(isPracticeStep ? 'practice' : 'explain');
                        setToolsDrawerOpen(false);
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
                          {tr(step.enTitle, step.arTitle, step.frTitle)}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] truncate">
                          {tr(step.enSub, step.arSub, step.frSub)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Teacher Memory */}
            {(learningMemory.needsReviewTopics.length > 0 ||
              learningMemory.understoodTopics.length > 0) && (
              <section className="rounded-2xl border border-white/10 bg-[#0E1530]/85 p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-[#DDD6FE]">
                  {tr('Teacher Memory', 'ذاكرة المعلّم', 'Mémoire du tuteur')}
                </p>
                {learningMemory.needsReviewTopics[0] && (
                  <p className="text-[#FDE68A] leading-snug">
                    {tr('Needs review: ', 'يحتاج مراجعة: ', 'À revoir : ')}
                    {learningMemory.needsReviewTopics[0]}
                  </p>
                )}
                {learningMemory.understoodTopics[0] && (
                  <p className="text-[#B6F36A] leading-snug">
                    {tr('Understood: ', 'مفهوم متقن: ', 'Acquis : ')}
                    {learningMemory.understoodTopics[0]}
                  </p>
                )}
              </section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
