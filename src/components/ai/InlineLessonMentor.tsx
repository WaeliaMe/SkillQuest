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
} from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedCycleStage, getUiCopy, translateDifficulty } from '../../lib/i18n';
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
      en: 'Explain simply',
      ar: 'اشرح ببساطة',
      fr: 'Expliquer simplement',
      es: 'Explicar sencillo',
      de: 'Einfach erklären',
      tr: 'Basitçe açıkla',
    },
    mode: 'explain-this',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Explain "${lesson.title}" in simple everyday language tailored to my current level.`,
        ar: `اشرح درس "${lesson.title}" بلغة يومية بسيطة ومناسبة لمستواي الحالي.`,
        fr: `Explique « ${lesson.title} » dans un langage simple adapté à mon niveau actuel.`,
        es: `Explica "${lesson.title}" con un lenguaje sencillo adaptado a mi nivel actual.`,
        de: `Erkläre „${lesson.title}“ in einfacher Alltagssprache passend zu meinem Level.`,
        tr: `"${lesson.title}" konusunu mevcut seviyeme uygun sade bir dille açıkla.`,
      }),
    Icon: Lightbulb,
  },
  {
    id: 'visual',
    labels: {
      en: 'Show visual diagram',
      ar: 'عرض رسم بياني',
      fr: 'Afficher un schéma',
      es: 'Mostrar diagrama',
      de: 'Diagramm zeigen',
      tr: 'Görsel şema göster',
    },
    mode: 'explain-this',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Create a clear visual diagram or concept map explaining how "${lesson.title}" works.`,
        ar: `أنشئ رسماً توضيحياً أو خريطة مفاهيم تشرح كيف يعمل موضوع "${lesson.title}".`,
        fr: `Crée un schéma visuel clair ou une carte mentale expliquant « ${lesson.title} ».`,
        es: `Crea un diagrama visual claro o mapa conceptual sobre "${lesson.title}".`,
        de: `Erstelle ein klares Diagramm oder eine Concept-Map zu „${lesson.title}“.`,
        tr: `"${lesson.title}" konusunun nasıl işlediğini anlatan net bir görsel şema oluştur.`,
      }),
    Icon: Layers,
  },
  {
    id: 'practice',
    labels: {
      en: 'Guide exercise',
      ar: 'وجّهني في التمرين',
      fr: "Guider l'exercice",
      es: 'Guiar ejercicio',
      de: 'Übung anleiten',
      tr: 'Alıştırmada rehberlik et',
    },
    mode: 'practice-with-me',
    promptBuilder: (lesson, notes, language) =>
      notes.trim()
        ? translateTriOrMulti(language, {
            en: `Review my draft notes for "${lesson.exercise.title}" and guide my next step without giving away the answer.`,
            ar: `راجع مسودة ملاحظاتي لتمرين "${lesson.exercise.title}" ووجّهني للخطوة التالية دون كشف الحل كاملاً.`,
            fr: `Relis mes notes pour « ${lesson.exercise.title} » et guide mon étape suivante sans donner la réponse.`,
            es: `Revisa mi borrador para "${lesson.exercise.title}" y guía mi siguiente paso sin dar la solución.`,
            de: `Prüfe meine Notizen zu „${lesson.exercise.title}“ und leite den nächsten Schritt an, ohne die Lösung zu verraten.`,
            tr: `"${lesson.exercise.title}" taslağımı incele ve cevabı vermeden bir sonraki adımı yönlendir.`,
          })
        : translateTriOrMulti(language, {
            en: `Guide me step by step on how to start "${lesson.exercise.title}".`,
            ar: `وجّهني خطوة بخطوة لكيفية البدء في تمرين "${lesson.exercise.title}".`,
            fr: `Guide-moi étape par étape pour démarrer « ${lesson.exercise.title} ».`,
            es: `Guíame paso a paso sobre cómo empezar "${lesson.exercise.title}".`,
            de: `Führe mich Schritt für Schritt an den Start von „${lesson.exercise.title}“ heran.`,
            tr: `"${lesson.exercise.title}" alıştırmasına nasıl başlayacağımı adım adım göster.`,
          }),
    Icon: ListOrdered,
  },
  {
    id: 'quiz',
    labels: {
      en: 'Test my knowledge',
      ar: 'اختبر فهمي',
      fr: 'Tester mes acquis',
      es: 'Probar mi nivel',
      de: 'Wissen testen',
      tr: 'Bilgimi sına',
    },
    mode: 'test-knowledge',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Ask me one focused check-in question on "${lesson.title}" without spoiling the answer.`,
        ar: `اطرح عليّ سؤال تحقق واحداً مركزاً حول "${lesson.title}" دون كشف الإجابة.`,
        fr: `Pose-moi une question ciblée sur « ${lesson.title} » sans révéler la réponse.`,
        es: `Hazme una pregunta enfocada sobre "${lesson.title}" sin revelar la respuesta.`,
        de: `Stelle mir eine gezielte Verständnisfrage zu „${lesson.title}“, ohne die Antwort zu verraten.`,
        tr: `"${lesson.title}" hakkında cevabı vermeden odaklı bir kontrol sorusu sor.`,
      }),
    Icon: Target,
  },
  {
    id: 'hint',
    labels: {
      en: 'Give a hint',
      ar: 'أعطني تلميحاً',
      fr: 'Donner un indice',
      es: 'Dar una pista',
      de: 'Hinweis geben',
      tr: 'İpucu ver',
    },
    mode: 'practice-with-me',
    promptBuilder: (lesson, _notes, language) =>
      translateTriOrMulti(language, {
        en: `Give me a gentle progressive hint for "${lesson.exercise.title}".`,
        ar: `أعطني تلميحاً تدريجياً لطيفاً لحل تمرين "${lesson.exercise.title}".`,
        fr: `Donne-moi un indice progressif pour « ${lesson.exercise.title} ».`,
        es: `Dame una pista progresiva para "${lesson.exercise.title}".`,
        de: `Gib mir einen schrittweisen Hinweis für „${lesson.exercise.title}“.`,
        tr: `"${lesson.exercise.title}" için kademeli bir ipucu ver.`,
      }),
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
    preferredLanguage,
    openAiStudio,
    applyTutorMemoryUpdate,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }) =>
    translateTriOrMulti(preferredLanguage, map);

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
          language: preferredLanguage,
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
          setErrorBanner(
            translateTriOrMulti(preferredLanguage, {
              en: 'Unable to reach the AI Mentor service right now.',
              ar: 'تعذر الوصول إلى خدمة المعلّم الذكي في الوقت الحالي.',
              fr: 'Impossible de joindre le service du mentor IA pour le moment.',
              es: 'No se pudo conectar con el servicio de mentor IA ahora mismo.',
              de: 'Der KI-Mentor-Dienst ist derzeit nicht erreichbar.',
              tr: 'Yapay Zeka Eğitmen hizmetine şu anda ulaşılamıyor.',
            })
          );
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
      preferredLanguage,
      profile,
      subSkill,
    ]
  );

  // Reset and automatically introduce every newly opened lesson (or Start Lesson click)
  useEffect(() => {
    const lessonKey = `${lesson.id}::${autoStartTrigger}::${preferredLanguage}`;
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
          translateTriOrMulti(preferredLanguage, {
            en: `Introduce Lesson ${lesson.order}: "${lesson.title}" in ${subSkill.name} (${moduleTitle}), explain the core concept clearly for my level (Lv.${levelInfo.level}), and ask one quick opening question.`,
            ar: `قدّم الدرس رقم ${lesson.order}: "${lesson.title}" ضمن مسار ${subSkill.name} (${moduleTitle})، واشرح الفكرة الأساسية بوضوح لمستواي (المستوى ${levelInfo.level}) ثم اطرح سؤالاً افتتاحياً سريعاً.`,
            fr: `Présente la leçon ${lesson.order} : « ${lesson.title} » dans ${subSkill.name} (${moduleTitle}), explique le concept clé pour mon niveau (Niv.${levelInfo.level}) et pose une question d’ouverture.`,
            es: `Presenta la lección ${lesson.order}: "${lesson.title}" en ${subSkill.name} (${moduleTitle}), explica la idea central para mi nivel (Nv.${levelInfo.level}) y haz una pregunta inicial.`,
            de: `Führe in Lektion ${lesson.order} „${lesson.title}“ in ${subSkill.name} (${moduleTitle}) ein, erkläre das Kernkonzept für Level ${levelInfo.level} und stelle eine kurze Einstiegsfrage.`,
            tr: `${subSkill.name} (${moduleTitle}) içindeki ${lesson.order}. dersi "${lesson.title}" tanıt, seviyeme uygun (Sv.${levelInfo.level}) temel kavramı açıkla ve kısa bir açılış sorusu sor.`,
          }),
          'introduce-lesson',
          true
        );
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, autoStartTrigger, preferredLanguage]);

  useEffect(() => {
    if (messages.length > 0 && feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length]);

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

  const experienceDiff = profile.assessmentResult?.answers.experienceLevel
    ? translateDifficulty(profile.assessmentResult.answers.experienceLevel, preferredLanguage)
    : translateDifficulty(subSkill.difficulty, preferredLanguage);

  return (
    <section
      aria-label={t({
        en: 'In-Lesson AI Mentor',
        ar: 'المعلّم الذكي داخل الدرس',
        fr: 'Mentor IA en leçon',
        es: 'Mentor IA en lección',
        de: 'KI-Mentor in der Lektion',
        tr: 'Ders İçi YZ Eğitmen',
      })}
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
                {t({
                  en: 'AI Mentor & Voice Teacher',
                  ar: 'المعلّم الذكي والمعلّم الصوتي',
                  fr: 'Mentor IA & Professeur Vocal',
                  es: 'Mentor IA y Profesor de Voz',
                  de: 'KI-Mentor & Sprachlehrer',
                  tr: 'YZ Eğitmen & Sesli Öğretmen',
                })}
              </h3>
              <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full border border-[#B6F36A]/45 bg-[#B6F36A]/10 text-[#B6F36A]">
                {t({
                  en: `Lesson ${lesson.order} Active`,
                  ar: `الدرس ${lesson.order} نشط`,
                  fr: `Leçon ${lesson.order} active`,
                  es: `Lección ${lesson.order} activa`,
                  de: `Lektion ${lesson.order} aktiv`,
                  tr: `Ders ${lesson.order} Aktif`,
                })}
              </span>
              {statusInfo && (
                <span
                  className={`font-mono-num text-[10px] px-2 py-0.5 rounded-full border ${
                    statusInfo.available
                      ? 'border-[#8B5CF6]/45 bg-[#8B5CF6]/15 text-[#DDD6FE]'
                      : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {statusInfo.available
                    ? t({
                        en: 'AI Live',
                        ar: 'متصل مباشر',
                        fr: 'IA en direct',
                        es: 'IA en vivo',
                        de: 'KI Live',
                        tr: 'YZ Canlı',
                      })
                    : t({
                        en: 'AI Key Required',
                        ar: 'مفتاح الذكاء مطلوب',
                        fr: 'Clé IA requise',
                        es: 'Clave IA requerida',
                        de: 'KI-Schlüssel nötig',
                        tr: 'YZ Anahtarı Gerekli',
                      })}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
              {t({
                en: `Teaching ${subSkill.name} · Adapted to Lv.${levelInfo.level} (${experienceDiff})`,
                ar: `تدريس ${subSkill.name} · مخصّص للمستوى ${levelInfo.level} (${experienceDiff})`,
                fr: `Enseignement ${subSkill.name} · Adapté au Niv.${levelInfo.level} (${experienceDiff})`,
                es: `Enseñando ${subSkill.name} · Adaptado al Nv.${levelInfo.level} (${experienceDiff})`,
                de: `Lehrt ${subSkill.name} · Angepasst an Lv.${levelInfo.level} (${experienceDiff})`,
                tr: `${subSkill.name} öğretiliyor · Sv.${levelInfo.level} (${experienceDiff})`,
              })}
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
            <span>
              {t({
                en: 'Full Studio',
                ar: 'الاستوديو الكامل',
                fr: 'Studio complet',
                es: 'Estudio completo',
                de: 'Vollstudio',
                tr: 'Tam Stüdyo',
              })}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 rtl:rotate-[-90deg]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-white/10 bg-[#151C36] text-[11px] font-medium text-[#D1D5DB] hover:text-[#F3F4F6] inline-flex items-center gap-1"
          >
            <span>
              {isExpanded
                ? t({
                    en: 'Minimize',
                    ar: 'تصغير',
                    fr: 'Réduire',
                    es: 'Minimizar',
                    de: 'Minimieren',
                    tr: 'Küçült',
                  })
                : t({
                    en: 'Expand',
                    ar: 'توسيع',
                    fr: 'Déplier',
                    es: 'Expandir',
                    de: 'Erweitern',
                    tr: 'Genişlet',
                  })}
            </span>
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
          const localizedStage = getLocalizedCycleStage(stage.id, preferredLanguage);
          return (
            <span
              key={stage.id}
              title={localizedStage.detail}
              className={`font-mono-num text-[10px] px-2 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                isCurrent
                  ? 'bg-[#8B5CF6]/30 border border-[#B6F36A]/60 text-[#F3F4F6] font-semibold'
                  : 'text-[#9CA3AF]'
              }`}
            >
              {stage.step}. {localizedStage.label}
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
                    void sendMessage(
                      action.promptBuilder(lesson, learnerNotes, preferredLanguage),
                      action.mode
                    )
                  }
                  className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#121933]/85 hover:border-[#B6F36A]/60 hover:text-[#B6F36A] text-xs font-medium text-[#E5E7EB] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Icon className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                  <span>{action.labels[preferredLanguage] ?? action.labels.en}</span>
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
                  {t({
                    en: 'Live AI Mentor Waiting for API Key',
                    ar: 'المعلّم الذكي بانتظار تفعيل مفتاح الخدمة',
                    fr: 'Mentor IA en attente de clé API',
                    es: 'Mentor IA esperando clave de API',
                    de: 'Live-KI-Mentor wartet auf API-Schlüssel',
                    tr: 'Canlı YZ Eğitmen API Anahtarı Bekliyor',
                  })}
                </p>
                <p className="leading-relaxed">
                  {t({
                    en: `Hi ${firstName} — configure GEMINI_API_KEY in server secrets to activate live voice-guided teaching, dynamic visuals, and submission evaluation for "${lesson.title}".`,
                    ar: `أهلاً ${firstName} — أضف مفتاح GEMINI_API_KEY في إعدادات الخادم لتفعيل الشرح الصوتي التفاعلي واللوحات المرئية وتقييم إجابات "${lesson.title}".`,
                    fr: `Salut ${firstName} — configurez GEMINI_API_KEY dans les secrets serveur pour activer le guidage vocal en direct et les visuels pour « ${lesson.title} ».`,
                    es: `Hola ${firstName}: configura GEMINI_API_KEY en los secretos del servidor para activar la enseñanza por voz y los gráficos para "${lesson.title}".`,
                    de: `Hallo ${firstName} — hinterlege GEMINI_API_KEY in den Server-Secrets, um Live-Sprachunterricht und Visuals für „${lesson.title}“ zu aktivieren.`,
                    tr: `Merhaba ${firstName} — "${lesson.title}" için canlı sesli anlatımı ve dinamik görselleri etkinleştirmek üzere sunucu ayarlarına GEMINI_API_KEY ekleyin.`,
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Conversation Messages */}
          {messages.length > 0 && (
            <div className="space-y-4 max-h-[520px] overflow-y-auto pe-1">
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
                        <MentorRichContent
                          content={msg.content}
                          uiLanguage={preferredLanguage}
                          dir={preferredLanguage === 'ar' ? 'rtl' : 'ltr'}
                        />

                        {/* Natural Voice Teaching Player with Play/Pause/Replay/Speed/Highlight */}
                        <VoiceTeacherPlayer
                          text={msg.content}
                          language={preferredLanguage}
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

                        {/* Selective Dynamic Visual Explanation */}
                        {msg.shouldShowVisual !== false && msg.boardContent && (
                          <InteractiveLearningBoard
                            board={msg.boardContent}
                            isLiveAiBoard={true}
                            language={preferredLanguage}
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
                                className="text-[11px] px-2.5 py-1 rounded-lg border border-white/15 bg-[#080C1B] hover:border-[#8B5CF6]/60 text-[#DDD6FE] text-start transition-colors"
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
                {t({
                  en: 'AI Mentor is preparing your personalized lesson explanation...',
                  ar: 'يقوم المعلّم الذكي بإعداد شرحك المخصّص للدرس...',
                  fr: 'Le mentor IA prépare votre explication personnalisée...',
                  es: 'El mentor IA está preparando tu explicación personalizada...',
                  de: 'Der KI-Mentor bereitet deine persönliche Erklärung vor...',
                  tr: 'YZ Eğitmen size özel ders anlatımını hazırlıyor...',
                })}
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
                    t({
                      en: `Introduce Lesson ${lesson.order}: "${lesson.title}" simply.`,
                      ar: `قدّم الدرس ${lesson.order}: "${lesson.title}" ببساطة.`,
                      fr: `Présente simplement la leçon ${lesson.order} : « ${lesson.title} ».`,
                      es: `Presenta la lección ${lesson.order}: "${lesson.title}" de forma sencilla.`,
                      de: `Stelle Lektion ${lesson.order} „${lesson.title}“ einfach vor.`,
                      tr: `${lesson.order}. dersi "${lesson.title}" basitçe tanıt.`,
                    }),
                    'introduce-lesson',
                    messages.length === 0
                  )
                }
                className="text-[11px] font-semibold text-[#B6F36A] hover:underline shrink-0"
              >
                {t({
                  en: 'Retry',
                  ar: 'إعادة المحاولة',
                  fr: 'Réessayer',
                  es: 'Reintentar',
                  de: 'Erneut versuchen',
                  tr: 'Tekrar Dene',
                })}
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
                <Sparkles className="w-3.5 h-3.5 inline me-1.5 text-[#B6F36A]" />
                {t({
                  en: `Latest AI Evaluation: ${latestEvaluation.score}% — ${
                    latestEvaluation.passed
                      ? 'Ready for Stage 6 Apply & Stage 7 Reflect.'
                      : 'Stage 5 Improve: ask the mentor to help refine your draft.'
                  }`,
                  ar: `أحدث تقييم ذكي: ${latestEvaluation.score}% — ${
                    latestEvaluation.passed
                      ? 'جاهز للمرحلة 6 (الإنجاز) والمرحلة 7 (التلخيص).'
                      : 'المرحلة 5 (التحسين): اطلب من المعلّم مساعدتك في تطوير إجابتك.'
                  }`,
                  fr: `Dernière évaluation IA : ${latestEvaluation.score}% — ${
                    latestEvaluation.passed
                      ? 'Prêt pour les étapes 6 Appliquer et 7 Réfléchir.'
                      : 'Étape 5 Améliorer : demandez au mentor d’affiner votre brouillon.'
                  }`,
                  es: `Última evaluación IA: ${latestEvaluation.score}% — ${
                    latestEvaluation.passed
                      ? 'Listo para la etapa 6 Aplicar y 7 Reflexionar.'
                      : 'Etapa 5 Mejorar: pide al mentor ayuda para perfeccionar tu borrador.'
                  }`,
                  de: `Letzte KI-Bewertung: ${latestEvaluation.score}% — ${
                    latestEvaluation.passed
                      ? 'Bereit für Phase 6 Anwenden & Phase 7 Reflektieren.'
                      : 'Phase 5 Verbessern: Bitte den Mentor um Tipps für deinen Entwurf.'
                  }`,
                  tr: `Son YZ Değerlendirmesi: %${latestEvaluation.score} — ${
                    latestEvaluation.passed
                      ? '6. Adım (Uygula) ve 7. Adım (Yansıt) için hazır.'
                      : '5. Adım (Geliştir): Taslağını iyileştirmek için eğitmenden yardım iste.'
                  }`,
                })}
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
              placeholder={t({
                en: `Ask your AI Mentor anything about "${lesson.title}"...`,
                ar: `اسأل المعلّم الذكي أي سؤال حول "${lesson.title}"...`,
                fr: `Posez toute question sur « ${lesson.title} »...`,
                es: `Pregunta a tu Mentor IA sobre "${lesson.title}"...`,
                de: `Frage deinen KI-Mentor etwas zu „${lesson.title}“...`,
                tr: `"${lesson.title}" hakkında eğitmenine soru sor...`,
              })}
              aria-label={ui.classroom.askTeacher}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#070A16] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/65 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label={ui.classroom.sendQuestion}
              className="sq-btn-primary min-h-[44px] min-w-[44px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-45 shrink-0"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
              <span className="hidden sm:inline">{ui.classroom.sendQuestion}</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
