import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Compass,
  HelpCircle,
  Layers,
  Lightbulb,
  ListOrdered,
  Send,
  Sparkles,
  Target,
  X,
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
  MentorChatMessage,
  StudioLearningMode,
  SubSkill,
  TeachingCycleStage,
} from '../../types/skillquest';
import { MentorRichContent } from './MentorRichContent';
import { VoiceTeacherPlayer } from './VoiceTeacherPlayer';

interface EmbeddedLessonMentorProps {
  isOpen: boolean;
  onClose: () => void;
  subSkill: SubSkill;
  lesson: Lesson;
  moduleTitle: string;
  learnerNotes: string;
}

const LESSON_QUICK_ACTIONS: {
  id: string;
  label: string;
  mode: StudioLearningMode;
  promptBuilder: (lesson: Lesson, notes: string) => string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'simpler',
    label: 'Explain more simply',
    mode: 'explain-this',
    promptBuilder: (lesson) =>
      `Explain "${lesson.title}" more simply using plain everyday language and an analogy.`,
    Icon: Lightbulb,
  },
  {
    id: 'example',
    label: 'Give me a real-world example',
    mode: 'explain-this',
    promptBuilder: (lesson) =>
      `Give me a concrete real-world workplace example of "${lesson.title}" and show how the parts connect.`,
    Icon: Layers,
  },
  {
    id: 'step-by-step',
    label: 'Show me step by step',
    mode: 'practice-with-me',
    promptBuilder: (lesson, notes) =>
      notes.trim()
        ? `Walk me step by step through the exercise "${lesson.exercise.title}" and review my current draft notes.`
        : `Show me step by step how to approach the exercise "${lesson.exercise.title}".`,
    Icon: ListOrdered,
  },
  {
    id: 'test',
    label: 'Test my understanding',
    mode: 'test-knowledge',
    promptBuilder: (lesson) =>
      `Test my understanding of "${lesson.title}" with one focused question without giving away the answer yet.`,
    Icon: Target,
  },
  {
    id: 'hint',
    label: 'Give me a hint',
    mode: 'practice-with-me',
    promptBuilder: (lesson) =>
      `Give me a gentle progressive hint for the exercise "${lesson.exercise.title}" without spoiling the full solution.`,
    Icon: HelpCircle,
  },
];

export function EmbeddedLessonMentor({
  isOpen,
  onClose,
  subSkill,
  lesson,
  moduleTitle,
  learnerNotes,
}: EmbeddedLessonMentorProps) {
  const {
    profile,
    levelInfo,
    learningMemory,
    openAiStudio,
    applyTutorMemoryUpdate,
  } = useSkillQuest();

  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [activeMode, setActiveMode] = useState<StudioLearningMode>('teach-me');
  const [cycleStage, setCycleStage] = useState<TeachingCycleStage>('understand');
  const [isLoading, setIsLoading] = useState(false);
  const [statusInfo, setStatusInfo] = useState<TutorStatusInfo | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([]);
    setErrorBanner(null);
    setCycleStage('understand');
  }, [lesson.id]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void aiTutorService.checkStatus().then((info) => {
      if (!cancelled) setStatusInfo(info);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const sendMessage = async (promptText: string, modeOverride?: StudioLearningMode) => {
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
        lesson,
        moduleTitle,
        learnerNotes,
      });

      const response = await aiTutorService.requestStudioGuidance({
        mode: chosenMode,
        message: trimmed,
        context: snapshot,
        learningMemory,
        history: nextHistory.slice(-8).map((m) => ({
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
        setErrorBanner('Unable to connect to the AI Mentor service. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Embedded Lesson AI Mentor"
    >
      {/* Subtle backdrop — keeps lesson layout intact underneath */}
      <button
        type="button"
        aria-label="Close AI Mentor panel"
        onClick={onClose}
        className="fixed inset-0 bg-[#050814]/65 backdrop-blur-[2px] transition-opacity"
      />

      {/* Desktop: right slide-over panel | Mobile: comfortable bottom sheet */}
      <aside className="relative z-10 w-full md:max-w-[440px] h-[85vh] md:h-full rounded-t-3xl md:rounded-none md:rounded-l-3xl border-t md:border-t-0 md:border-l border-[#8B5CF6]/40 bg-[#0B0F1E]/95 backdrop-blur-2xl shadow-[-16px_0_48px_-12px_rgba(8,10,24,0.95)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 bg-[#11172D]/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/illustrations/ill-ai-tutor-bot.webp"
              alt="SkillQuest AI Mentor"
              className="w-11 h-11 rounded-xl object-cover border border-[#8B5CF6]/45 shrink-0 shadow-[0_6px_18px_-4px_rgba(139,92,246,0.65)]"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-sm font-bold text-[#F3F4F6]">
                  Ask AI Mentor
                </h2>
                <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full border border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A] whitespace-nowrap">
                  Context: Lesson {lesson.order}
                </span>
              </div>
              <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">{lesson.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                openAiStudio({
                  subSkillId: subSkill.id,
                  lessonId: lesson.id,
                  mode: activeMode,
                });
              }}
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#171F3B] hover:border-[#B6F36A]/55 text-[11px] font-semibold text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
              title="Open full AI Learning Studio"
            >
              <span>Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Mentor"
              className="w-9 h-9 rounded-xl border border-white/10 bg-[#151C32] hover:border-[#8B5CF6]/60 text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6-Stage Teaching Methodology Strip */}
        <div className="px-4 py-2 border-b border-white/10 bg-[#0D1326] flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          {TEACHING_CYCLE_STAGES.map((stage) => {
            const active = stage.id === cycleStage;
            return (
              <span
                key={stage.id}
                className={`text-[10px] font-mono-num px-2 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#8B5CF6]/30 border border-[#8B5CF6]/60 text-[#F3F4F6] font-semibold'
                    : 'text-[#9CA3AF]'
                }`}
              >
                {stage.step}. {stage.label}
              </span>
            );
          })}
        </div>

        {/* Conversation Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Welcome Context Card */}
          <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#121933]/85 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#DDD6FE] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                <span>In-Lesson Mentor + Coach</span>
              </span>
              {statusInfo && (
                <span
                  className={`font-mono-num text-[10px] px-2 py-0.5 rounded-full border ${
                    statusInfo.available
                      ? 'border-[#B6F36A]/40 bg-[#B6F36A]/10 text-[#B6F36A]'
                      : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {statusInfo.available ? 'Gemini Ready' : 'AI Key Needed'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#D1D5DB] leading-relaxed">
              Hi {profile.displayName.split(' ')[0]} — I can see{' '}
              <span className="text-[#F3F4F6] font-medium">{lesson.title}</span>
              {learnerNotes.trim() ? ' and your scratchpad notes' : ''}. Choose a quick action
              below or ask any question without leaving your lesson.
            </p>
          </div>

          {/* 5 Required Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LESSON_QUICK_ACTIONS.map((action) => {
              const Icon = action.Icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() =>
                    void sendMessage(action.promptBuilder(lesson, learnerNotes), action.mode)
                  }
                  className="min-h-[40px] text-left px-3 py-2 rounded-xl border border-[#8B5CF6]/30 bg-[#131A34]/80 hover:border-[#B6F36A]/55 hover:bg-[#192244] text-xs font-medium text-[#E5E7EB] flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Icon className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />
                  <span className="leading-snug">{action.label}</span>
                </button>
              );
            })}
          </div>

          {/* Messages */}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-1.5 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white shadow-[0_10px_24px_-12px_rgba(124,58,237,0.85)]'
                    : 'border border-[#8B5CF6]/30 bg-[#11172D]/95 text-[#E5E7EB]'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                ) : (
                  <div className="space-y-3">
                    <MentorRichContent content={msg.content} />
                    <VoiceTeacherPlayer text={msg.content} compact />

                    {msg.hint && (
                      <div className="rounded-xl border border-[#B6F36A]/35 bg-[#101C26] px-3 py-2 text-xs text-[#D9F99D]">
                        <span className="font-semibold text-[#B6F36A]">Progressive Hint: </span>
                        {msg.hint}
                      </div>
                    )}

                    {msg.shouldShowVisual !== false &&
                      msg.boardContent?.diagramNodes &&
                      msg.boardContent.diagramNodes.length > 0 && (
                        <div className="rounded-xl border border-white/10 bg-[#080C1B] p-2.5 space-y-1.5">
                          <p className="font-mono-num text-[10px] uppercase tracking-wider text-[#C4B5FD]">
                            {msg.boardContent.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            {msg.boardContent.diagramNodes.map((n, i) => (
                              <React.Fragment key={i}>
                                <span className="px-2 py-1 rounded-lg bg-[#151D3B] border border-[#8B5CF6]/35 text-[#F3F4F6]">
                                  {n.label}
                                </span>
                                {i < msg.boardContent!.diagramNodes!.length - 1 && (
                                  <span className="text-[#B6F36A]" aria-hidden="true">
                                    →
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}

                    {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedPrompts.map((sp, i) => (
                          <button
                            key={i}
                            type="button"
                            disabled={isLoading}
                            onClick={() => void sendMessage(sp)}
                            className="text-[11px] px-2.5 py-1 rounded-lg border border-white/15 bg-[#0D1328] hover:border-[#8B5CF6]/60 text-[#DDD6FE] text-left transition-colors"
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
            <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#11172D]/90 px-4 py-3 flex items-center gap-3">
              <Compass className="w-4 h-4 text-[#B6F36A] animate-spin" aria-hidden="true" />
              <span className="text-xs text-[#D1D5DB]">
                AI Mentor is crafting structured guidance for Lesson {lesson.order}...
              </span>
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs text-amber-100"
            >
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-200">Live AI Mentor Unavailable</p>
                <p className="leading-relaxed text-amber-100/90">{errorBanner}</p>
              </div>
            </div>
          )}
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(inputValue);
          }}
          className="p-3.5 border-t border-white/10 bg-[#0E1428] shrink-0"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask about ${lesson.title}...`}
              aria-label="Ask AI Mentor a question about this lesson"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#080B16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Send message to AI Mentor"
              className="sq-btn-primary min-h-[44px] min-w-[44px] px-3.5 rounded-xl text-white flex items-center justify-center disabled:opacity-45 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
