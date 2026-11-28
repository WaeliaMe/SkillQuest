import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Layers,
  Lightbulb,
  ListOrdered,
  Send,
  Sparkles,
  Target,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import {
  aiTutorService,
  buildTutorContextSnapshot,
  TEACHING_CYCLE_STAGES,
  TutorApiError,
  TutorStatusInfo,
} from '../../services/aiTutorService';
import type {
  Lesson,
  LessonEvaluationResult,
  MentorChatMessage,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
} from '../../types/skillquest';
import { InteractiveLearningBoard } from './InteractiveLearningBoard';
import { MentorRichContent } from './MentorRichContent';
import { VoiceTeacherPlayer } from './VoiceTeacherPlayer';

interface InlineLessonMentorProps {
  subSkill: SubSkill;
  lesson: Lesson;
  moduleTitle: string;
  learnerNotes: string;
  externalCycleStage?: TeachingCycleStage;
  latestEvaluation?: LessonEvaluationResult | null;
  autoStartTrigger: number;
  onCycleStageChange?: (stage: TeachingCycleStage) => void;
}

const QUICK_MENTOR_ACTIONS: {
  id: string;
  label: string;
  mode: StudioLearningMode;
  promptBuilder: (lesson: Lesson, notes: string) => string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'simpler',
    label: 'Explain simply',
    mode: 'explain-this',
    promptBuilder: (lesson) =>
      `Explain "${lesson.title}" in simple everyday language tailored to my current level.`,
    Icon: Lightbulb,
  },
  {
    id: 'visual',
    label: 'Show visual diagram',
    mode: 'explain-this',
    promptBuilder: (lesson) =>
      `Create a clear visual diagram or concept map explaining how "${lesson.title}" works.`,
    Icon: Layers,
  },
  {
    id: 'practice',
    label: 'Guide exercise',
    mode: 'practice-with-me',
    promptBuilder: (lesson, notes) =>
      notes.trim()
        ? `Review my draft notes for "${lesson.exercise.title}" and guide my next step without giving away the answer.`
        : `Guide me step by step on how to start "${lesson.exercise.title}".`,
    Icon: ListOrdered,
  },
  {
    id: 'quiz',
    label: 'Test my knowledge',
    mode: 'test-knowledge',
    promptBuilder: (lesson) =>
      `Ask me one focused check-in question on "${lesson.title}" without spoiling the answer.`,
    Icon: Target,
  },
  {
    id: 'hint',
    label: 'Give a hint',
    mode: 'practice-with-me',
    promptBuilder: (lesson) =>
      `Give me a gentle progressive hint for "${lesson.exercise.title}".`,
    Icon: HelpCircle,
  },
];

export function InlineLessonMentor({
  subSkill,
  lesson,
  moduleTitle,
  learnerNotes,
  externalCycleStage,
  latestEvaluation,
  autoStartTrigger,
  onCycleStageChange,
}: InlineLessonMentorProps) {
  const {
    profile,
    levelInfo,
    learningMemory,
    openAiStudio,
    applyTutorMemoryUpdate,
  } = useSkillQuest();

  const [isExpanded, setIsExpanded] = useState(true);
  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [activeMode, setActiveMode] = useState<StudioLearningMode>('introduce-lesson');
  const [cycleStage, setCycleStage] = useState<TeachingCycleStage>('understand');
  const [isLoading, setIsLoading] = useState(false);
  const [statusInfo, setStatusInfo] = useState<TutorStatusInfo | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const introducedLessonKeyRef = useRef<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (externalCycleStage) {
      setCycleStage(externalCycleStage);
    }
  }, [externalCycleStage]);

  const sendMessage = useCallback(
    async (promptText: string, modeOverride?: StudioLearningMode, isAutoIntro = false) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      const chosenMode = modeOverride ?? activeMode;
      setActiveMode(chosenMode);
      setErrorBanner(null);

      const userMsg: MentorChatMessage | null = isAutoIntro
        ? null
        : {
            id: `u-${Date.now()}`,
            role: 'user',
            content: trimmed,
            mode: chosenMode,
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
          learnerNotes,
        });

        const response = await aiTutorService.requestStudioGuidance({
          mode: chosenMode,
          message: trimmed,
          context: snapshot,
          learningMemory,
          history: historySnapshot.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        });

        setCycleStage(response.cycleStage);
        onCycleStageChange?.(response.cycleStage);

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
          setErrorBanner('Unable to reach the AI Mentor service right now.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      activeMode,
      applyTutorMemoryUpdate,
      learnerNotes,
      learningMemory,
      lesson,
      levelInfo.level,
      messages,
      moduleTitle,
      onCycleStageChange,
      profile,
      subSkill,
    ]
  );

  // Reset and automatically introduce every newly opened lesson (or Start Lesson click)
  useEffect(() => {
    const lessonKey = `${lesson.id}::${autoStartTrigger}`;
    if (introducedLessonKeyRef.current === lessonKey) return;
    introducedLessonKeyRef.current = lessonKey;

    setMessages([]);
    setErrorBanner(null);
    setCycleStage('understand');
    onCycleStageChange?.('understand');
    setIsExpanded(true);

    let cancelled = false;

    void aiTutorService.checkStatus().then((info) => {
      if (cancelled) return;
      setStatusInfo(info);
      if (info.available) {
        void sendMessage(
          `Introduce Lesson ${lesson.order}: "${lesson.title}" in ${subSkill.name} (${moduleTitle}), explain the core concept clearly for my level (Lv.${levelInfo.level}), and ask one quick opening question.`,
          'introduce-lesson',
          true
        );
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, autoStartTrigger]);

  useEffect(() => {
    if (messages.length > 0 && feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length]);

  const firstName = profile.displayName.split(' ')[0] || 'Learner';

  return (
    <section
      aria-label="In-Lesson AI Mentor"
      className="sq-kit-card rounded-2xl border border-[#8B5CF6]/45 bg-gradient-to-b from-[#131937]/95 to-[#0B1022]/95 overflow-hidden shadow-[0_18px_46px_-16px_rgba(139,92,246,0.45)]"
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#10162E]/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/illustrations/ill-ai-tutor-bot.webp"
            alt="SkillQuest AI Mentor"
            className="w-11 h-11 rounded-xl object-cover border border-[#8B5CF6]/50 shrink-0 shadow-[0_6px_18px_-4px_rgba(139,92,246,0.65)]"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#F3F4F6]">
                AI Mentor &amp; Voice Teacher
              </h3>
              <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full border border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]">
                Lesson {lesson.order} Active
              </span>
              {statusInfo && (
                <span
                  className={`font-mono-num text-[10px] px-2 py-0.5 rounded-full border ${
                    statusInfo.available
                      ? 'border-[#8B5CF6]/45 bg-[#8B5CF6]/15 text-[#DDD6FE]'
                      : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {statusInfo.available ? 'Gemini Live' : 'AI Key Required'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
              Teaching {subSkill.name} · Adapted to Lv.{levelInfo.level} (
              {profile.assessmentResult?.answers.experienceLevel ?? subSkill.difficulty})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              openAiStudio({
                subSkillId: subSkill.id,
                lessonId: lesson.id,
                mode: 'teach-me',
              })
            }
            className="sq-glass-btn min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1"
          >
            <span>Full Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-white/10 bg-[#151C36] text-[11px] font-medium text-[#D1D5DB] hover:text-[#F3F4F6] inline-flex items-center gap-1"
          >
            <span>{isExpanded ? 'Minimize' : 'Expand'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* 7-Stage Teaching Cycle Strip */}
      <div className="px-4 sm:px-5 py-2 border-b border-white/10 bg-[#0A0F20] flex items-center gap-1.5 overflow-x-auto">
        {TEACHING_CYCLE_STAGES.map((stage) => {
          const isCurrent = stage.id === cycleStage;
          return (
            <span
              key={stage.id}
              title={stage.detail}
              className={`font-mono-num text-[10px] px-2 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                isCurrent
                  ? 'bg-[#8B5CF6]/30 border border-[#B6F36A]/60 text-[#F3F4F6] font-semibold'
                  : 'text-[#9CA3AF]'
              }`}
            >
              {stage.step}. {stage.label}
            </span>
          );
        })}
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Quick Contextual Teaching Buttons */}
          <div className="flex flex-wrap gap-2">
            {QUICK_MENTOR_ACTIONS.map((action) => {
              const Icon = action.Icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() =>
                    void sendMessage(action.promptBuilder(lesson, learnerNotes), action.mode)
                  }
                  className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933]/85 hover:border-[#B6F36A]/60 hover:text-[#B6F36A] text-xs font-medium text-[#E5E7EB] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Icon className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>

          {/* Unconfigured Honest Notice */}
          {statusInfo && !statusInfo.available && messages.length === 0 && !isLoading && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs text-amber-100">
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-200">
                  Live AI Mentor Waiting for Gemini API Key
                </p>
                <p className="leading-relaxed">
                  Hi {firstName} — add <code>GEMINI_API_KEY</code> in{' '}
                  <strong>Settings &gt; Secrets</strong> to activate live voice-guided teaching,
                  dynamic visuals, and submission evaluation for <strong>{lesson.title}</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Conversation Messages */}
          {messages.length > 0 && (
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`w-full sm:max-w-[95%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'sm:w-auto bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white'
                        : 'border border-[#8B5CF6]/30 bg-[#0D1328]/95 text-[#E5E7EB]'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    ) : (
                      <div className="space-y-3">
                        <MentorRichContent content={msg.content} />

                        {/* Natural Voice Teaching Player with Play/Pause/Replay/Speed/Highlight */}
                        <VoiceTeacherPlayer text={msg.content} />

                        {msg.hint && (
                          <div className="rounded-xl border border-[#B6F36A]/35 bg-[#101C26] px-3 py-2 text-xs text-[#D9F99D]">
                            <span className="font-semibold text-[#B6F36A]">
                              Progressive Hint:{' '}
                            </span>
                            {msg.hint}
                          </div>
                        )}

                        {/* Selective Dynamic Visual Explanation */}
                        {msg.shouldShowVisual !== false && msg.boardContent && (
                          <InteractiveLearningBoard
                            board={msg.boardContent}
                            isLiveAiBoard={true}
                            onPracticePrompt={(p) =>
                              void sendMessage(p, 'test-knowledge')
                            }
                          />
                        )}

                        {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.suggestedPrompts.map((sp, i) => (
                              <button
                                key={i}
                                type="button"
                                disabled={isLoading}
                                onClick={() => void sendMessage(sp, 'teach-me')}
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
              <div ref={feedEndRef} />
            </div>
          )}

          {isLoading && (
            <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#0D1328]/90 px-4 py-3 flex items-center gap-3">
              <Compass className="w-4 h-4 text-[#B6F36A] animate-spin" aria-hidden="true" />
              <span className="text-xs text-[#D1D5DB]">
                AI Mentor is preparing your personalized lesson explanation...
              </span>
            </div>
          )}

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
                  void sendMessage(
                    `Introduce Lesson ${lesson.order}: "${lesson.title}" simply.`,
                    'introduce-lesson',
                    messages.length === 0
                  )
                }
                className="text-[11px] font-semibold text-[#B6F36A] hover:underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Latest Evaluation Coaching Banner if available */}
          {latestEvaluation && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 ${
                latestEvaluation.passed
                  ? 'border-[#B6F36A]/40 bg-[#B6F36A]/10 text-[#D9F99D]'
                  : 'border-amber-400/40 bg-amber-500/10 text-amber-100'
              }`}
            >
              <span>
                <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-[#B6F36A]" />
                Latest AI Evaluation: <strong>{latestEvaluation.score}%</strong> —{' '}
                {latestEvaluation.passed
                  ? 'Ready for Stage 6 Apply & Stage 7 Reflect.'
                  : 'Stage 5 Improve: ask the mentor to help refine your draft.'}
              </span>
            </div>
          )}

          {/* Prompt Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputValue, 'teach-me');
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask your AI Mentor anything about "${lesson.title}"...`}
              aria-label="Ask in-lesson AI Mentor a question"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Send question to AI Mentor"
              className="sq-btn-primary min-h-[44px] min-w-[44px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-45 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
