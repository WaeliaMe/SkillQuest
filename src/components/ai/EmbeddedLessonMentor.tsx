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
} from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedCycleStage, getUiCopy } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import {
  aiTutorService,
  buildTutorContextSnapshot,
  TEACHING_CYCLE_STAGES,
  TutorApiError,
  TutorStatusInfo,
} from '../../services/aiTutorService';
import type {
  LearningLanguage,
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
  labels: Record<LearningLanguage, string>;
  mode: StudioLearningMode;
  promptBuilder: (
    lesson: Lesson,
    notes: string,
    language: LearningLanguage
  ) => string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'simpler',
    labels: {
      en: 'Explain more simply',
      ar: 'اشرح بطريقة أبسط',
      fr: 'Expliquer plus simplement',
      es: 'Explicar más sencillo',
      de: 'Einfacher erklären',
      tr: 'Daha basit açıkla',
    },
    mode: 'explain-this',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Explain "${lesson.title}" more simply using plain everyday language and an analogy.`,
        ar: `اشرح "${lesson.title}" بطريقة أبسط باستخدام لغة يومية واضحة وتشبيه من الواقع.`,
        fr: `Explique « ${lesson.title} » plus simplement avec des mots du quotidien et une analogie.`,
        es: `Explica "${lesson.title}" de manera más sencilla con lenguaje cotidiano y una analogía.`,
        de: `Erkläre „${lesson.title}“ einfacher mit Alltagssprache und einer Analogie.`,
        tr: `"${lesson.title}" konusunu günlük sade bir dil ve benzetmeyle daha basit açıkla.`,
      }),
    Icon: Lightbulb,
  },
  {
    id: 'example',
    labels: {
      en: 'Give me a real-world example',
      ar: 'أعطني مثالاً واقعياً',
      fr: 'Donner un exemple réel',
      es: 'Dame un ejemplo real',
      de: 'Praxisbeispiel geben',
      tr: 'Gerçek hayattan örnek ver',
    },
    mode: 'explain-this',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Give me a concrete real-world workplace example of "${lesson.title}" and show how the parts connect.`,
        ar: `أعطني مثالاً عملياً واقعياً من بيئة العمل لموضوع "${lesson.title}" ووضّح ترابط أجزائه.`,
        fr: `Donne-moi un exemple concret en entreprise de « ${lesson.title} » et montre comment les éléments s'articulent.`,
        es: `Dame un ejemplo laboral concreto de "${lesson.title}" y muestra cómo se conectan sus partes.`,
        de: `Gib mir ein konkretes Arbeitsplatzbeispiel für „${lesson.title}“ und zeige die Zusammenhänge.`,
        tr: `"${lesson.title}" için iş hayatından somut bir örnek ver ve parçaların bağlantısını göster.`,
      }),
    Icon: Layers,
  },
  {
    id: 'step-by-step',
    labels: {
      en: 'Show me step by step',
      ar: 'وضّح لي خطوة بخطوة',
      fr: 'Montrer étape par étape',
      es: 'Mostrar paso a paso',
      de: 'Schritt für Schritt zeigen',
      tr: 'Adım adım göster',
    },
    mode: 'practice-with-me',
    promptBuilder: (lesson, notes, language) =>
      notes.trim()
        ? translateTriOrMulti(language, {
            en: `Walk me step by step through the exercise "${lesson.exercise.title}" and review my current draft notes.`,
            ar: `امشِ معي خطوة بخطوة في تمرين "${lesson.exercise.title}" وراجع مسودة ملاحظاتي الحالية.`,
            fr: `Accompagne-moi étape par étape sur « ${lesson.exercise.title} » et relis mes notes actuelles.`,
            es: `Guíame paso a paso en el ejercicio "${lesson.exercise.title}" y revisa mi borrador actual.`,
            de: `Führe mich Schritt für Schritt durch „${lesson.exercise.title}“ und prüfe meine aktuellen Notizen.`,
            tr: `"${lesson.exercise.title}" alıştırmasında adım adım rehberlik et ve mevcut notlarımı incele.`,
          })
        : translateTriOrMulti(language, {
            en: `Show me step by step how to approach the exercise "${lesson.exercise.title}".`,
            ar: `أرني خطوة بخطوة كيفية التعامل مع تمرين "${lesson.exercise.title}".`,
            fr: `Montre-moi étape par étape comment aborder l'exercice « ${lesson.exercise.title} ».`,
            es: `Muéstrame paso a paso cómo abordar el ejercicio "${lesson.exercise.title}".`,
            de: `Zeige mir Schritt für Schritt, wie ich die Übung „${lesson.exercise.title}“ angehe.`,
            tr: `"${lesson.exercise.title}" alıştırmasına nasıl yaklaşacağımı adım adım göster.`,
          }),
    Icon: ListOrdered,
  },
  {
    id: 'test',
    labels: {
      en: 'Test my understanding',
      ar: 'اختبر استيعابي',
      fr: 'Tester ma compréhension',
      es: 'Evaluar mi comprensión',
      de: 'Verständnis testen',
      tr: 'Anlayışımı test et',
    },
    mode: 'test-knowledge',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Test my understanding of "${lesson.title}" with one focused question without giving away the answer yet.`,
        ar: `اختبر فهمي لموضوع "${lesson.title}" بسؤال واحد مركّز دون كشف الإجابة مسبقاً.`,
        fr: `Teste ma compréhension de « ${lesson.title} » avec une question ciblée sans révéler la réponse.`,
        es: `Evalúa mi comprensión de "${lesson.title}" con una pregunta enfocada sin revelar la respuesta.`,
        de: `Teste mein Verständnis von „${lesson.title}“ mit einer gezielten Frage, ohne die Antwort zu verraten.`,
        tr: `"${lesson.title}" konusunu anlayışımı cevabı vermeden odaklı bir soruyla sına.`,
      }),
    Icon: Target,
  },
  {
    id: 'hint',
    labels: {
      en: 'Give me a hint',
      ar: 'أعطني تلميحاً',
      fr: 'Donner un indice',
      es: 'Dame una pista',
      de: 'Hinweis geben',
      tr: 'İpucu ver',
    },
    mode: 'practice-with-me',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Give me a gentle progressive hint for the exercise "${lesson.exercise.title}" without spoiling the full solution.`,
        ar: `أعطني تلميحاً تدريجياً مساعداً لتمرين "${lesson.exercise.title}" دون حرق الحل الكامل.`,
        fr: `Donne-moi un indice progressif pour « ${lesson.exercise.title} » sans dévoiler toute la solution.`,
        es: `Dame una pista progresiva para "${lesson.exercise.title}" sin revelar toda la solución.`,
        de: `Gib mir einen schrittweisen Hinweis für „${lesson.exercise.title}“, ohne die ganze Lösung zu verraten.`,
        tr: `"${lesson.exercise.title}" için tüm çözümü bozmadan kademeli bir ipucu ver.`,
      }),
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
    preferredLanguage,
    openAiStudio,
    applyTutorMemoryUpdate,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }) =>
    translateTriOrMulti(preferredLanguage, map);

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
        language: preferredLanguage,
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
        setErrorBanner(
          t({
            en: 'Unable to connect to the AI Mentor service. Please try again.',
            ar: 'تعذر الاتصال بخدمة المعلّم الذكي. يرجى المحاولة مرة أخرى.',
            fr: 'Impossible de se connecter au service de mentor IA. Veuillez réessayer.',
            es: 'No se pudo conectar con el servicio de mentor IA. Inténtalo de nuevo.',
            de: 'Verbindung zum KI-Mentor-Dienst fehlgeschlagen. Bitte erneut versuchen.',
            tr: 'Yapay Zeka Eğitmen hizmetine bağlanılamadı. Lütfen tekrar deneyin.',
          })
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const firstName =
    profile.displayName.split(' ')[0] ||
    t({
      en: 'Learner',
      ar: 'المتعلّم',
      fr: 'Apprenant',
      es: 'Estudiante',
      de: 'Lernende',
      tr: 'Öğrenci',
    });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={t({
        en: 'Embedded Lesson AI Mentor',
        ar: 'المعلّم الذكي للدرس',
        fr: 'Mentor IA intégré à la leçon',
        es: 'Mentor IA integrado en la lección',
        de: 'Integrierter KI-Lektionsmentor',
        tr: 'Gömülü Ders YZ Eğitmeni',
      })}
    >
      {/* Subtle backdrop — keeps lesson layout intact underneath */}
      <button
        type="button"
        aria-label={ui.common.close}
        onClick={onClose}
        className="fixed inset-0 bg-[#050814]/65 backdrop-blur-[2px] transition-opacity"
      />

      {/* Desktop: end slide-over panel | Mobile: comfortable bottom sheet */}
      <aside className="relative z-10 w-full md:max-w-[440px] h-[85vh] md:h-full rounded-t-3xl md:rounded-none md:rounded-s-3xl border-t md:border-t-0 md:border-s border-[#8B5CF6]/40 bg-[#0B0F1E]/95 backdrop-blur-2xl shadow-[-16px_0_48px_-12px_rgba(8,10,24,0.95)] flex flex-col overflow-hidden">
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
                  {t({
                    en: 'Ask AI Mentor',
                    ar: 'اسأل المعلّم الذكي',
                    fr: 'Demander au Mentor IA',
                    es: 'Preguntar al Mentor IA',
                    de: 'KI-Mentor fragen',
                    tr: 'YZ Eğitmene Sor',
                  })}
                </h2>
                <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full border border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A] whitespace-nowrap">
                  {t({
                    en: `Context: Lesson ${lesson.order}`,
                    ar: `السياق: الدرس ${lesson.order}`,
                    fr: `Contexte : Leçon ${lesson.order}`,
                    es: `Contexto: Lección ${lesson.order}`,
                    de: `Kontext: Lektion ${lesson.order}`,
                    tr: `Bağlam: Ders ${lesson.order}`,
                  })}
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
              title={ui.common.openInAiStudio}
            >
              <span>
                {t({
                  en: 'Studio',
                  ar: 'الاستوديو',
                  fr: 'Studio',
                  es: 'Estudio',
                  de: 'Studio',
                  tr: 'Stüdyo',
                })}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.common.close}
              className="w-9 h-9 rounded-xl border border-white/10 bg-[#151C32] hover:border-[#8B5CF6]/60 text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 7-Stage Teaching Methodology Strip */}
        <div className="px-4 py-2 border-b border-white/10 bg-[#0D1326] flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          {TEACHING_CYCLE_STAGES.map((stage) => {
            const active = stage.id === cycleStage;
            const localizedStage = getLocalizedCycleStage(stage.id, preferredLanguage);
            return (
              <span
                key={stage.id}
                className={`text-[10px] font-mono-num px-2 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#8B5CF6]/30 border border-[#8B5CF6]/60 text-[#F3F4F6] font-semibold'
                    : 'text-[#9CA3AF]'
                }`}
              >
                {stage.step}. {localizedStage.label}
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
                <span>
                  {t({
                    en: 'In-Lesson Mentor + Coach',
                    ar: 'مرشد ومدرّب داخل الدرس',
                    fr: 'Mentor + Coach en leçon',
                    es: 'Mentor + Coach en lección',
                    de: 'Lektions-Mentor + Coach',
                    tr: 'Ders İçi Eğitmen + Koç',
                  })}
                </span>
              </span>
              {statusInfo && (
                <span
                  className={`font-mono-num text-[10px] px-2 py-0.5 rounded-full border ${
                    statusInfo.available
                      ? 'border-[#B6F36A]/40 bg-[#B6F36A]/10 text-[#B6F36A]'
                      : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {statusInfo.available
                    ? t({
                        en: 'AI Ready',
                        ar: 'الذكاء جاهز',
                        fr: 'IA prête',
                        es: 'IA lista',
                        de: 'KI bereit',
                        tr: 'YZ Hazır',
                      })
                    : t({
                        en: 'AI Key Needed',
                        ar: 'مفتاح الذكاء مطلوب',
                        fr: 'Clé IA requise',
                        es: 'Clave IA requerida',
                        de: 'KI-Schlüssel nötig',
                        tr: 'YZ Anahtarı Gerekli',
                      })}
                </span>
              )}
            </div>
            <p className="text-xs text-[#D1D5DB] leading-relaxed">
              {t({
                en: `Hi ${firstName} — I can see "${lesson.title}"${
                  learnerNotes.trim() ? ' and your scratchpad notes' : ''
                }. Choose a quick action below or ask any question without leaving your lesson.`,
                ar: `أهلاً ${firstName} — أتابع معك درس "${lesson.title}"${
                  learnerNotes.trim() ? ' وملاحظاتك المكتوبة' : ''
                }. اختر إجراءً سريعاً أدناه أو اطرح أي سؤال دون مغادرة الدرس.`,
                fr: `Salut ${firstName} — je vois « ${lesson.title} »${
                  learnerNotes.trim() ? ' et vos notes' : ''
                }. Choisissez une action rapide ci-dessous ou posez une question sans quitter la leçon.`,
                es: `Hola ${firstName}: tengo presente "${lesson.title}"${
                  learnerNotes.trim() ? ' y tus notas de trabajo' : ''
                }. Elige una acción rápida abajo o pregunta sin salir de la lección.`,
                de: `Hallo ${firstName} — ich sehe „${lesson.title}“${
                  learnerNotes.trim() ? ' und deine Notizen' : ''
                }. Wähle unten eine Schnellaktion oder stelle eine Frage direkt hier.`,
                tr: `Merhaba ${firstName} — "${lesson.title}" dersini${
                  learnerNotes.trim() ? ' ve çalışma notlarını' : ''
                } takip ediyorum. Aşağıdan hızlı bir işlem seç veya dersten çıkmadan soru sor.`,
              })}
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
                    void sendMessage(
                      action.promptBuilder(lesson, learnerNotes, preferredLanguage),
                      action.mode
                    )
                  }
                  className="min-h-[40px] text-start px-3 py-2 rounded-xl border border-[#8B5CF6]/30 bg-[#131A34]/80 hover:border-[#B6F36A]/55 hover:bg-[#192244] text-xs font-medium text-[#E5E7EB] flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Icon className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />
                  <span className="leading-snug">
                    {action.labels[preferredLanguage] ?? action.labels.en}
                  </span>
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
                    <MentorRichContent
                      content={msg.content}
                      uiLanguage={preferredLanguage}
                      dir={preferredLanguage === 'ar' ? 'rtl' : 'ltr'}
                    />
                    <VoiceTeacherPlayer
                      text={msg.content}
                      language={preferredLanguage}
                      compact
                    />

                    {msg.hint && (
                      <div className="rounded-xl border border-[#B6F36A]/35 bg-[#101C26] px-3 py-2 text-xs text-[#D9F99D]">
                        <span className="font-semibold text-[#B6F36A]">
                          {t({
                            en: 'Progressive Hint: ',
                            ar: 'تلميح تدريجي: ',
                            fr: 'Indice progressif : ',
                            es: 'Pista progresiva: ',
                            de: 'Hinweis: ',
                            tr: 'Aşamalı İpucu: ',
                          })}
                        </span>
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
                                  <span
                                    className="text-[#B6F36A] inline-block rtl:rotate-180"
                                    aria-hidden="true"
                                  >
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
                            className="text-[11px] px-2.5 py-1 rounded-lg border border-white/15 bg-[#0D1328] hover:border-[#8B5CF6]/60 text-[#DDD6FE] text-start transition-colors"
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
                {t({
                  en: `AI Mentor is crafting structured guidance for Lesson ${lesson.order}...`,
                  ar: `يقوم المعلّم الذكي بصياغة شرح منظّم للدرس ${lesson.order}...`,
                  fr: `Le mentor IA prépare des conseils structurés pour la leçon ${lesson.order}...`,
                  es: `El mentor IA está preparando una guía estructurada para la lección ${lesson.order}...`,
                  de: `Der KI-Mentor erstellt eine strukturierte Anleitung für Lektion ${lesson.order}...`,
                  tr: `YZ Eğitmen ${lesson.order}. ders için yapılandırılmış rehberlik hazırlıyor...`,
                })}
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
                <p className="font-semibold text-amber-200">
                  {t({
                    en: 'Live AI Mentor Unavailable',
                    ar: 'المعلّم الذكي غير متاح حالياً',
                    fr: 'Mentor IA indisponible',
                    es: 'Mentor IA no disponible',
                    de: 'Live-KI-Mentor nicht verfügbar',
                    tr: 'Canlı YZ Eğitmen Kullanılamıyor',
                  })}
                </p>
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
              placeholder={t({
                en: `Ask about ${lesson.title}...`,
                ar: `اسأل عن ${lesson.title}...`,
                fr: `Question sur ${lesson.title}...`,
                es: `Pregunta sobre ${lesson.title}...`,
                de: `Frage zu ${lesson.title}...`,
                tr: `${lesson.title} hakkında sor...`,
              })}
              aria-label={ui.classroom.askTeacher}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#080B16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label={ui.classroom.sendQuestion}
              className="sq-btn-primary min-h-[44px] min-w-[44px] px-3.5 rounded-xl text-white flex items-center justify-center disabled:opacity-45 shrink-0"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
