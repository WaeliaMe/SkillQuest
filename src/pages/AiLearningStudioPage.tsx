import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  Languages,
  LayoutPanelTop,
  MessageSquareText,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { AiTeacherCharacter } from '../components/ai/AiTeacherCharacter';
import { InteractiveLearningBoard } from '../components/ai/InteractiveLearningBoard';
import { MentorRichContent } from '../components/ai/MentorRichContent';
import { VoiceTeacherPlayer } from '../components/ai/VoiceTeacherPlayer';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import { AssetIcon, getCategoryAssetName } from '../components/ui/AssetKitPrimitives';
import { useSkillQuest } from '../context/SkillQuestContext';
import { SKILL_CATEGORIES } from '../data/catalog';
import {
  getAllLessonsForSubSkill,
  getContinueLessonForSubSkill,
  getModulesForSubSkill,
  getSubSkillById,
  SUB_SKILLS,
} from '../data/taxonomy';
import {
  aiTutorService,
  buildLessonCurriculumBoard,
  buildTutorContextSnapshot,
  STUDIO_MODE_META,
  TEACHING_CYCLE_STAGES,
  TutorApiError,
  TutorStatusInfo,
} from '../services/aiTutorService';
import type {
  LearningBoardData,
  MentorChatMessage,
  StudioLearningMode,
  TeachingCycleStage,
} from '../types/skillquest';

const MODE_BUTTONS: {
  id: StudioLearningMode;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'teach-me', label: 'Teach Me', Icon: BookOpen },
  { id: 'explain-this', label: 'Explain This', Icon: MessageSquareText },
  { id: 'test-knowledge', label: 'Test My Knowledge', Icon: Target },
  { id: 'practice-with-me', label: 'Practice With Me', Icon: Code2 },
  { id: 'coach-me', label: 'Coach Me', Icon: BarChart3 },
];

export function AiLearningStudioPage() {
  const {
    profile,
    levelInfo,
    selectedSubSkillId,
    selectedLessonId,
    learningMemory,
    preferredLanguage,
    setPreferredLanguage,
    aiStudioLaunchIntent,
    clearAiStudioLaunchIntent,
    openSubSkillLesson,
    navigate,
    applyTutorMemoryUpdate,
    markTopicUnderstood,
    flagTopicForReview,
    addLearningGoal,
    removeLearningGoal,
  } = useSkillQuest();

  const [studioSubSkillId, setStudioSubSkillId] = useState<string>(selectedSubSkillId);
  const [studioLessonId, setStudioLessonId] = useState<string | null>(selectedLessonId);

  useEffect(() => {
    setStudioSubSkillId(selectedSubSkillId);
  }, [selectedSubSkillId]);

  useEffect(() => {
    if (selectedLessonId) {
      setStudioLessonId(selectedLessonId);
    }
  }, [selectedLessonId]);

  const subSkill = useMemo(
    () => getSubSkillById(studioSubSkillId) ?? SUB_SKILLS[0],
    [studioSubSkillId]
  );
  const category = useMemo(
    () => SKILL_CATEGORIES.find((c) => c.id === subSkill.categoryId) ?? SKILL_CATEGORIES[0],
    [subSkill.categoryId]
  );
  const modules = useMemo(() => getModulesForSubSkill(subSkill.id), [subSkill.id]);
  const allLessons = useMemo(() => getAllLessonsForSubSkill(subSkill.id), [subSkill.id]);

  const continueInfo = useMemo(
    () =>
      getContinueLessonForSubSkill(
        subSkill.id,
        profile.completedLessonIds ?? [],
        profile.lastLessonBySubSkill ?? {}
      ),
    [subSkill.id, profile.completedLessonIds, profile.lastLessonBySubSkill]
  );

  const activeLesson = useMemo(() => {
    if (studioLessonId) {
      const matched = allLessons.find((l) => l.id === studioLessonId);
      if (matched) return matched;
    }
    return continueInfo.nextLesson;
  }, [allLessons, continueInfo.nextLesson, studioLessonId]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeLesson.moduleId) ?? modules[0],
    [activeLesson.moduleId, modules]
  );

  const [activeMode, setActiveMode] = useState<StudioLearningMode>('teach-me');
  const [cycleStage, setCycleStage] = useState<TeachingCycleStage>('understand');
  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [newGoalInput, setNewGoalInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusInfo, setStatusInfo] = useState<TutorStatusInfo | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [centerView, setCenterView] = useState<'split' | 'chat' | 'board'>('split');
  const [liveBoard, setLiveBoard] = useState<{
    data: LearningBoardData;
    isAiGenerated: boolean;
  } | null>(null);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    void aiTutorService.checkStatus().then((info) => {
      if (!cancelled) setStatusInfo(info);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!aiStudioLaunchIntent) return;
    if (aiStudioLaunchIntent.mode) {
      setActiveMode(aiStudioLaunchIntent.mode);
    }
    if (aiStudioLaunchIntent.subSkillId) {
      setStudioSubSkillId(aiStudioLaunchIntent.subSkillId);
    }
    if (aiStudioLaunchIntent.lessonId) {
      setStudioLessonId(aiStudioLaunchIntent.lessonId);
    }
    if (aiStudioLaunchIntent.initialPrompt) {
      setInputValue(aiStudioLaunchIntent.initialPrompt);
    }
    clearAiStudioLaunchIntent();
  }, [aiStudioLaunchIntent, clearAiStudioLaunchIntent]);

  useEffect(() => {
    setLiveBoard(null);
    setCycleStage('understand');
  }, [activeLesson.id, subSkill.id]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const curriculumBoard = useMemo(
    () => buildLessonCurriculumBoard(subSkill, activeLesson),
    [activeLesson, subSkill]
  );

  const displayedBoard = liveBoard?.data ?? curriculumBoard;
  const isLiveAiBoard = Boolean(liveBoard?.isAiGenerated);

  const sendStudioMessage = async (
    promptText: string,
    modeOverride?: StudioLearningMode
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const chosenMode = modeOverride ?? activeMode;
    setActiveMode(chosenMode);
    setErrorBanner(null);

    const userMsg: MentorChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      mode: chosenMode,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsLoading(true);

    try {
      const snapshot = buildTutorContextSnapshot({
        profile,
        learnerLevel: levelInfo.level,
        subSkill,
        lesson: activeLesson,
        moduleTitle: activeModule.title,
      });

      const response = await aiTutorService.requestStudioGuidance({
        mode: chosenMode,
        message: trimmed,
        language: preferredLanguage,
        context: snapshot,
        learningMemory,
        history: nextHistory.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      setCycleStage(response.cycleStage);
      if (response.shouldShowVisual !== false) {
        setLiveBoard({ data: response.boardContent, isAiGenerated: true });
      }

      if (response.memoryUpdate) {
        applyTutorMemoryUpdate({
          understoodTopic: response.memoryUpdate.understoodTopic,
          gapTopic: response.memoryUpdate.gapTopic,
          recommendedNext: response.memoryUpdate.recommendedNext,
          coachSummary:
            chosenMode === 'coach-me' ? response.boardContent.summary : undefined,
        });
      }

      const assistantMsg: MentorChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        mode: chosenMode,
        cycleStage: response.cycleStage,
        hint: response.hint,
        boardContent: response.boardContent,
        shouldShowVisual: response.shouldShowVisual,
        suggestedPrompts: response.suggestedPrompts,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      if (err instanceof TutorApiError) {
        setErrorBanner(err.message);
      } else {
        setErrorBanner('Unable to reach the AI Mentor backend right now.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const firstName = profile.displayName.split(' ')[0] || 'Learner';
  const modeInfo = STUDIO_MODE_META[activeMode];
  const recentQuizEntries = Object.entries(profile.lessonQuizScores ?? {}).slice(-3);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-7 space-y-5">
      {/* Top Studio Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
              AI Learning Studio
            </h1>
            <span className="font-mono-num text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 text-[#DDD6FE]">
              Mentor + Coach
            </span>
            {statusInfo && (
              <span
                className={`font-mono-num text-[11px] px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${
                  statusInfo.available
                    ? 'border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]'
                    : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    statusInfo.available ? 'bg-[#B6F36A]' : 'bg-amber-400'
                  }`}
                />
                <span>
                  {statusInfo.available ? 'Gemini AI Active' : 'GEMINI_API_KEY Required'}
                </span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#9CA3AF]">
            Interactive text-and-visual learning with your hybrid AI Mentor and Coach — tailored
            directly to your current SkillQuest path.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Studio language"
            className="inline-flex items-center rounded-xl border border-[#8B5CF6]/30 bg-[#080C1B] p-1 gap-1"
          >
            <Languages className="w-3.5 h-3.5 text-[#C4B5FD] mx-1" aria-hidden="true" />
            {(['en', 'ar', 'fr'] as const).map((langOpt) => (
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
                {langOpt === 'ar' ? 'العربية' : langOpt === 'fr' ? 'Français' : 'English'}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setLiveBoard(null);
                setErrorBanner(null);
                setCycleStage('understand');
              }}
              className="sq-glass-btn min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-[#D1D5DB] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
              <span>New Session</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openSubSkillLesson(subSkill.id, activeLesson.id)}
            className="sq-btn-primary min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>Continue Current Lesson</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* 3-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: AI Mascot, 5 Learning Modes, 6-Stage Cycle */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="sq-kit-card rounded-2xl p-4 sm:p-5 space-y-4">
            {/* Animated AI Teacher Character */}
            <div className="flex flex-col items-center text-center gap-2 pb-3 border-b border-white/10">
              <AiTeacherCharacter
                state={isLoading ? 'thinking' : messages.length > 0 ? 'explaining' : 'idle'}
                language={preferredLanguage}
                compact
              />
              <div>
                <h2 className="font-display text-base font-bold text-[#F3F4F6]">
                  SkillQuest AI
                </h2>
                <p className="text-xs text-[#C4B5FD]">Mentor + Coach</p>
              </div>
            </div>

            {/* 5 Learning Modes */}
            <div className="space-y-2" role="radiogroup" aria-label="Learning modes">
              <p className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Learning Modes
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                {MODE_BUTTONS.map((mode) => {
                  const Icon = mode.Icon;
                  const active = activeMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setActiveMode(mode.id)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-2.5 text-xs sm:text-sm font-semibold transition-all ${
                        active
                          ? 'sq-btn-primary border-[#A78BFA]/70 text-white shadow-[0_8px_22px_-8px_rgba(139,92,246,0.8)]'
                          : 'border-[#8B5CF6]/25 bg-[#0D1328]/80 text-[#D1D5DB] hover:border-[#8B5CF6]/55 hover:text-[#F3F4F6]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#B6F36A]' : 'text-[#C4B5FD]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#9CA3AF] leading-relaxed pt-1">
                {modeInfo.shortDesc}
              </p>
            </div>
          </div>

          {/* 7-Stage Teaching Methodology Cycle */}
          <div className="sq-kit-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                Teaching Cycle
              </h3>
              <span className="font-mono-num text-[10px] text-[#B6F36A]">7 Stages</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {TEACHING_CYCLE_STAGES.map((stage) => {
                const isActive = stage.id === cycleStage;
                return (
                  <div
                    key={stage.id}
                    className={`rounded-xl border px-2.5 py-2 flex items-center gap-2.5 transition-colors ${
                      isActive
                        ? 'border-[#B6F36A]/55 bg-[#B6F36A]/10'
                        : 'border-white/5 bg-[#0B1022]/70'
                    }`}
                  >
                    <span
                      className={`font-mono-num text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#B6F36A] text-[#0B0F1E]'
                          : 'bg-[#171E3B] text-[#9CA3AF]'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isActive ? 'text-[#F3F4F6]' : 'text-[#D1D5DB]'
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p className="text-[10px] text-[#9CA3AF] truncate">{stage.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN: Mentor Conversation Area + Interactive Learning Board */}
        <main className="lg:col-span-6 space-y-4 min-w-0">
          {/* View Mode Bar for Conversation / Learning Board */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#8B5CF6]/25 bg-[#0D1224]/90 px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <LayoutPanelTop className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#F3F4F6] truncate">
                {subSkill.name} · L{activeLesson.order}
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#070A14] p-1 border border-white/10">
              {(
                [
                  { id: 'split', label: 'Split View' },
                  { id: 'chat', label: 'Mentor Chat' },
                  { id: 'board', label: 'Learning Board' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCenterView(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    centerView === tab.id
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* A. Mentor Conversation Area */}
          {centerView !== 'board' && (
            <section
              aria-label="Mentor Conversation"
              className="sq-kit-card rounded-2xl flex flex-col overflow-hidden"
            >
              <div
                ref={chatScrollRef}
                className="p-4 sm:p-5 space-y-4 max-h-[500px] min-h-[290px] overflow-y-auto"
              >
                {/* Personalized Studio Greeting + Mode-Driven Prompt Chips */}
                <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#0D1328]/90 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src="/assets/illustrations/ill-ai-tutor-bot.webp"
                      alt=""
                      aria-hidden="true"
                      className="w-9 h-9 rounded-xl object-cover border border-[#8B5CF6]/45 shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-[#F3F4F6]">
                        Hi {firstName}! Ready for {modeInfo.label} on{' '}
                        <span className="text-[#C4B5FD]">{activeLesson.title}</span>.
                      </p>
                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        Every answer updates the Interactive Learning Board below with visual
                        flows, examples, or diagnostic feedback.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {modeInfo.suggestedPrompts.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void sendStudioMessage(prompt, activeMode)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#141C38] hover:border-[#B6F36A]/60 hover:text-[#B6F36A] text-xs font-medium text-[#E5E7EB] text-left transition-colors disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message Feed */}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-1.5 ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white shadow-[0_10px_28px_-12px_rgba(124,58,237,0.85)]'
                          : 'border border-[#8B5CF6]/30 bg-[#0D1328]/95 text-[#E5E7EB]'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                            <span className="text-[11px] font-semibold text-[#C4B5FD] inline-flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" />
                              <span>
                                {STUDIO_MODE_META[msg.mode].label} ·{' '}
                                {msg.cycleStage ? `Stage: ${msg.cycleStage}` : 'Guidance'}
                              </span>
                            </span>
                            {msg.boardContent && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLiveBoard({
                                    data: msg.boardContent!,
                                    isAiGenerated: true,
                                  })
                                }
                                className="text-[10px] font-mono-num text-[#B6F36A] hover:underline"
                              >
                                Show on Board
                              </button>
                            )}
                          </div>

                          <MentorRichContent
                            content={msg.content}
                            dir={preferredLanguage === 'ar' ? 'rtl' : 'ltr'}
                          />
                          <VoiceTeacherPlayer
                            text={msg.content}
                            language={preferredLanguage}
                            compact
                            hideTranscriptBox
                          />

                          {msg.hint && (
                            <div className="rounded-xl border border-[#B6F36A]/35 bg-[#101D26] px-3 py-2 text-xs text-[#D9F99D]">
                              <span className="font-semibold text-[#B6F36A]">
                                Progressive Hint:{' '}
                              </span>
                              {msg.hint}
                            </div>
                          )}

                          {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {msg.suggestedPrompts.map((sp, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  disabled={isLoading}
                                  onClick={() => void sendStudioMessage(sp)}
                                  className="text-[11px] px-2.5 py-1 rounded-lg border border-white/15 bg-[#080C1B] hover:border-[#8B5CF6]/60 text-[#DDD6FE] text-left transition-colors"
                                >
                                  {sp}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#0D1328]/90 px-4 py-3 flex items-center gap-3">
                    <Compass className="w-4 h-4 text-[#B6F36A] animate-spin" aria-hidden="true" />
                    <span className="text-xs text-[#D1D5DB]">
                      SkillQuest AI is preparing structured mentor guidance &amp; visual board...
                    </span>
                  </div>
                )}

                {errorBanner && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-100"
                  >
                    <AlertCircle
                      className="w-4 h-4 text-amber-300 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="font-semibold text-amber-200">
                        Live Gemini AI Mentor Unavailable
                      </p>
                      <p className="leading-relaxed text-amber-100/90">{errorBanner}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendStudioMessage(inputValue);
                }}
                className="p-3.5 sm:p-4 border-t border-white/10 bg-[#0B1022]/95"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={`Ask your AI Mentor in ${modeInfo.label} mode...`}
                    aria-label="Ask AI Mentor anything"
                    className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    aria-label="Send message"
                    className="sq-btn-primary min-h-[44px] min-w-[44px] px-4 rounded-xl text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-45 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* C. Interactive Learning Board */}
          {centerView !== 'chat' && (
            <InteractiveLearningBoard
              board={displayedBoard}
              isLiveAiBoard={isLiveAiBoard}
              language={preferredLanguage}
                onInspectElement={(label, detail) =>
                  void sendStudioMessage(
                    preferredLanguage === 'ar'
                      ? `اشرح لي العنصر "${label}"${detail ? ` (${detail})` : ''} بمثال واضح.`
                      : preferredLanguage === 'fr'
                        ? `Explique-moi l’élément « ${label} »${detail ? ` (${detail})` : ''} avec un exemple pratique.`
                        : `Zoom in and explain "${label}"${detail ? ` (${detail})` : ''} with a practical example.`,
                    'explain-this'
                  )
                }
              onPracticePrompt={(p) => void sendStudioMessage(p, 'test-knowledge')}
            />
          )}
        </main>

        {/* RIGHT COLUMN: Learning Context Panel + Learning Memory Panel */}
        <aside className="lg:col-span-3 space-y-4">
          {/* B. Learning Context Panel */}
          <section className="sq-kit-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#F3F4F6] inline-flex items-center gap-2">
                <Target className="w-4 h-4 text-[#B6F36A]" aria-hidden="true" />
                <span>Learning Context</span>
              </h2>
              <span className="font-mono-num text-[11px] text-[#B6F36A]">
                {continueInfo.progressPercent}%
              </span>
            </div>

            {/* Active Specialization & Path Card */}
            <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#0B1022]/90 p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <AssetIcon
                  name={getCategoryAssetName(subSkill.categoryId)}
                  size="md"
                  glow="purple"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-mono-num uppercase tracking-wider text-[#C4B5FD]">
                    {category.shortName}
                  </p>
                  <p className="font-display text-sm font-bold text-[#F3F4F6] truncate">
                    {subSkill.name}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] truncate">
                    {subSkill.learningPathTitle}
                  </p>
                </div>
              </div>

              <XpProgressTrack
                variant="xp"
                percent={continueInfo.progressPercent}
                currentValueLabel={`${continueInfo.completedCount}/${continueInfo.totalCount} lessons`}
                targetValueLabel="Path"
              />
            </div>

            {/* Switch Track / Lesson Selectors */}
            <div className="space-y-2.5 text-xs">
              <div>
                <label
                  htmlFor="studio-subskill-select"
                  className="block text-[10px] font-mono-num uppercase tracking-wider text-[#9CA3AF] mb-1"
                >
                  Specialization
                </label>
                <select
                  id="studio-subskill-select"
                  value={subSkill.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setStudioSubSkillId(nextId);
                    const nextContinue = getContinueLessonForSubSkill(
                      nextId,
                      profile.completedLessonIds ?? [],
                      profile.lastLessonBySubSkill ?? {}
                    );
                    setStudioLessonId(nextContinue.nextLesson.id);
                  }}
                  className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#080C1B] text-xs text-[#F3F4F6] focus:outline-none focus:border-[#8B5CF6]"
                >
                  {SUB_SKILLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="studio-lesson-select"
                  className="block text-[10px] font-mono-num uppercase tracking-wider text-[#9CA3AF] mb-1"
                >
                  Active Module &amp; Lesson
                </label>
                <select
                  id="studio-lesson-select"
                  value={activeLesson.id}
                  onChange={(e) => setStudioLessonId(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#080C1B] text-xs text-[#F3F4F6] focus:outline-none focus:border-[#8B5CF6]"
                >
                  {modules.map((m) => (
                    <optgroup key={m.id} label={m.title}>
                      {m.lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          L{l.order}: {l.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Compact Context Metadata Rows */}
              <div className="rounded-xl border border-white/10 bg-[#0B1022]/75 divide-y divide-white/5">
                <div className="px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#9CA3AF]">Your Level</span>
                  <span className="font-mono-num font-semibold text-[#B6F36A]">
                    Lv.{levelInfo.level} ·{' '}
                    {profile.assessmentResult?.answers.experienceLevel ?? subSkill.difficulty}
                  </span>
                </div>
                <div className="px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#9CA3AF]">Completed</span>
                  <span className="font-mono-num font-semibold text-[#F3F4F6]">
                    {(profile.completedLessonIds ?? []).length} lessons ·{' '}
                    {profile.completedQuestIds.length} quests
                  </span>
                </div>
              </div>
            </div>

            {/* Editable Learning Goals */}
            <div className="space-y-2 pt-1 border-t border-white/10">
              <p className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Current Learning Goals
              </p>
              <div className="space-y-1.5">
                {learningMemory.learningGoals.map((goal) => (
                  <div
                    key={goal}
                    className="rounded-lg border border-white/10 bg-[#0B1022]/85 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs text-[#E5E7EB]"
                  >
                    <span className="truncate">{goal}</span>
                    {learningMemory.learningGoals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLearningGoal(goal)}
                        aria-label={`Remove goal ${goal}`}
                        className="text-[#9CA3AF] hover:text-amber-300 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newGoalInput.trim()) return;
                  addLearningGoal(newGoalInput);
                  setNewGoalInput('');
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={newGoalInput}
                  onChange={(e) => setNewGoalInput(e.target.value)}
                  placeholder="Add a learning goal..."
                  aria-label="Add a learning goal"
                  className="flex-1 min-h-[34px] px-2.5 rounded-lg border border-white/15 bg-[#070A16] text-xs text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="submit"
                  disabled={!newGoalInput.trim()}
                  aria-label="Add learning goal"
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-[#8B5CF6]/40 bg-[#151C36] hover:border-[#B6F36A]/60 text-[#B6F36A] flex items-center justify-center disabled:opacity-45"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </section>

          {/* E. Learning Memory Panel */}
          <section className="sq-kit-card rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#F3F4F6] inline-flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
                <span>Learning Memory</span>
              </h2>
              <button
                type="button"
                onClick={() =>
                  void sendStudioMessage(
                    'Audit my Learning Memory and give me prioritized coaching next steps.',
                    'coach-me'
                  )
                }
                disabled={isLoading}
                className="text-[11px] font-semibold text-[#B6F36A] hover:underline disabled:opacity-50"
              >
                Ask Coach
              </button>
            </div>

            {/* Understood Topics */}
            <div className="rounded-xl border border-[#B6F36A]/25 bg-[#0D1724]/80 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#B6F36A] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Understood</span>
                </span>
                <button
                  type="button"
                  onClick={() => markTopicUnderstood(activeLesson.title)}
                  className="text-[10px] text-[#9CA3AF] hover:text-[#B6F36A]"
                >
                  + Mark current
                </button>
              </div>
              {learningMemory.understoodTopics.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {learningMemory.understoodTopics.slice(0, 5).map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => flagTopicForReview(topic)}
                      title="Click to move to Needs Review"
                      className="text-[11px] px-2 py-0.5 rounded-md border border-[#B6F36A]/35 bg-[#B6F36A]/10 text-[#E5E7EB] hover:border-amber-400/50 text-left"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#9CA3AF]">
                  Complete lessons or master concepts with your AI Mentor to build mastery memory.
                </p>
              )}
            </div>

            {/* Needs Review / Knowledge Gaps */}
            <div className="rounded-xl border border-amber-400/25 bg-[#171628]/80 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Needs Review</span>
                </span>
                <button
                  type="button"
                  onClick={() => flagTopicForReview(activeLesson.title)}
                  className="text-[10px] text-[#9CA3AF] hover:text-amber-200"
                >
                  + Flag current
                </button>
              </div>
              {learningMemory.needsReviewTopics.length > 0 ? (
                <div className="space-y-1.5">
                  {learningMemory.needsReviewTopics.slice(0, 4).map((topic) => (
                    <div
                      key={topic}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B1022]/80 px-2.5 py-1.5"
                    >
                      <span className="text-[11px] text-[#E5E7EB] truncate">{topic}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            void sendStudioMessage(
                              `Help me close my knowledge gap on "${topic}".`,
                              'coach-me'
                            )
                          }
                          className="text-[10px] font-semibold text-[#C4B5FD] hover:text-[#B6F36A]"
                        >
                          Coach
                        </button>
                        <button
                          type="button"
                          onClick={() => markTopicUnderstood(topic)}
                          title="Mark understood"
                          className="text-[10px] text-[#9CA3AF] hover:text-[#B6F36A]"
                        >
                          ✓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#9CA3AF]">
                  No flagged knowledge gaps right now. Ask Coach Me anytime for a diagnostic
                  review.
                </p>
              )}
            </div>

            {/* Assessment & Quiz Snapshot */}
            <div className="rounded-xl border border-white/10 bg-[#0B1022]/80 p-3 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#DDD6FE]">Assessment &amp; Quizzes</span>
                {!profile.assessmentResult && (
                  <button
                    type="button"
                    onClick={() => navigate('assessment')}
                    className="text-[10px] text-[#B6F36A] hover:underline"
                  >
                    Take Assessment
                  </button>
                )}
              </div>
              {profile.assessmentResult ? (
                <p className="text-[#9CA3AF] leading-relaxed">
                  {profile.assessmentResult.readinessSummary}
                </p>
              ) : (
                <p className="text-[#9CA3AF]">
                  Calibrate your career goal via Skill Assessment to sharpen AI recommendations.
                </p>
              )}
              {recentQuizEntries.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recentQuizEntries.map(([lid, score]) => (
                    <span
                      key={lid}
                      className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-[#141C36] border border-white/10 text-[#B6F36A]"
                    >
                      {lid.slice(-5)}: {score}%
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Recommended Next Step */}
            <div className="rounded-xl border border-[#8B5CF6]/35 bg-[#121936]/90 p-3 space-y-2">
              <p className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Next Recommendation
              </p>
              <p className="text-xs text-[#F3F4F6] leading-relaxed">
                {learningMemory.recommendedNextStep}
              </p>
              <button
                type="button"
                onClick={() => openSubSkillLesson(subSkill.id, activeLesson.id)}
                className="text-[11px] font-semibold text-[#B6F36A] hover:underline inline-flex items-center gap-1"
              >
                <span>Open active lesson</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
