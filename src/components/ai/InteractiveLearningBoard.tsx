import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  Check,
  Code2,
  Copy,
  Eye,
  GitBranch,
  GitFork,
  Layers,
  ListChecks,
  Network,
  PieChart,
  Server,
  Sparkles,
  Table2,
} from '@/src/components/ui/lucideIcons';
import { translateTriOrMulti } from '../../lib/languages';
import type {
  LearningBoardAnalogyBlock,
  LearningBoardData,
  LearningLanguage,
} from '../../types/skillquest';
import { pickDiagramNodeIconName, UiKitIcon } from './UiKitIcon';

interface InteractiveLearningBoardProps {
  board: LearningBoardData;
  isLiveAiBoard: boolean;
  language?: LearningLanguage;
  categoryId?: string;
  embedded?: boolean;
  activeInspectLabel?: string | null;
  isAnimatingFlow?: boolean;
  revealedCount?: number;
  activeElementIndex?: number;
  totalVisualSteps?: number;
  revealAll?: boolean;
  onToggleRevealAll?: () => void;
  onInspectElement?: (label: string, detail?: string) => void;
  onPracticePrompt?: (prompt: string) => void;
}

const BOARD_TYPE_META: Record<
  string,
  {
    labels: Record<LearningLanguage, string>;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  concept: {
    labels: {
      en: 'Concept Breakdown',
      ar: 'تفصيل المفهوم',
      fr: 'Analyse du concept',
      es: 'Desglose del concepto',
      de: 'Konzeptanalyse',
      tr: 'Kavram Analizi',
    },
    Icon: BookOpen,
  },
  flowchart: {
    labels: {
      en: 'Flowchart',
      ar: 'مخطط انسيابي',
      fr: 'Organigramme',
      es: 'Diagrama de flujo',
      de: 'Flussdiagramm',
      tr: 'Akış Şeması',
    },
    Icon: GitBranch,
  },
  process: {
    labels: {
      en: 'Process Diagram',
      ar: 'مخطط العمليات',
      fr: 'Schéma de processus',
      es: 'Diagrama de proceso',
      de: 'Prozessdiagramm',
      tr: 'Süreç Diyagramı',
    },
    Icon: Layers,
  },
  workflow: {
    labels: {
      en: 'Step-by-Step Workflow',
      ar: 'سير العمل خطوة بخطوة',
      fr: 'Flux étape par étape',
      es: 'Flujo paso a paso',
      de: 'Schritt-für-Schritt-Ablauf',
      tr: 'Adım Adım İş Akışı',
    },
    Icon: GitBranch,
  },
  decision: {
    labels: {
      en: 'Decision Flowchart',
      ar: 'مخطط القرار المنطقي',
      fr: 'Arbre de décision',
      es: 'Árbol de decisión',
      de: 'Entscheidungsbaum',
      tr: 'Karar Şeması',
    },
    Icon: GitFork,
  },
  timeline: {
    labels: {
      en: 'Timeline & Stages',
      ar: 'الخط الزمني والمراحل',
      fr: 'Chronologie & étapes',
      es: 'Línea temporal y etapas',
      de: 'Zeitachse & Phasen',
      tr: 'Zaman Çizelgesi',
    },
    Icon: CalendarClock,
  },
  concept_map: {
    labels: {
      en: 'Concept Map',
      ar: 'خريطة المفاهيم',
      fr: 'Carte conceptuelle',
      es: 'Mapa conceptual',
      de: 'Konzeptkarte',
      tr: 'Kavram Haritası',
    },
    Icon: Network,
  },
  architecture: {
    labels: {
      en: 'System Architecture',
      ar: 'بنية النظام',
      fr: 'Architecture système',
      es: 'Arquitectura del sistema',
      de: 'Systemarchitektur',
      tr: 'Sistem Mimarisi',
    },
    Icon: Server,
  },
  chart: {
    labels: {
      en: 'Data & Trend Chart',
      ar: 'رسم بياني تحليلي',
      fr: 'Graphique analytique',
      es: 'Gráfico de datos y tendencias',
      de: 'Daten- & Trenddiagramm',
      tr: 'Veri ve Trend Grafiği',
    },
    Icon: BarChart3,
  },
  pie: {
    labels: {
      en: 'Distribution & Breakdown',
      ar: 'توزيع النسب والمكونات',
      fr: 'Répartition & proportions',
      es: 'Distribución y desglose',
      de: 'Verteilung & Anteile',
      tr: 'Dağılım ve Oranlar',
    },
    Icon: PieChart,
  },
  analogy: {
    labels: {
      en: 'Visual Analogy & Code',
      ar: 'تشبيه بصري مع التطبيق',
      fr: 'Analogie visuelle & code',
      es: 'Analogía visual y código',
      de: 'Visuelle Analogie & Code',
      tr: 'Görsel Benzetme ve Kod',
    },
    Icon: Layers,
  },
  comparison: {
    labels: {
      en: 'Comparison Table',
      ar: 'جدول مقارنة',
      fr: 'Tableau comparatif',
      es: 'Tabla comparativa',
      de: 'Vergleichstabelle',
      tr: 'Karşılaştırma Tablosu',
    },
    Icon: Table2,
  },
  code: {
    labels: {
      en: 'Practical Code / Template',
      ar: 'مثال عملي / كود',
      fr: 'Code / Modèle pratique',
      es: 'Código / Plantilla práctica',
      de: 'Praxis-Code / Vorlage',
      tr: 'Pratik Kod / Şablon',
    },
    Icon: Code2,
  },
  instructions: {
    labels: {
      en: 'Practice Instructions',
      ar: 'خطوات التطبيق',
      fr: 'Instructions pratiques',
      es: 'Instrucciones prácticas',
      de: 'Praxisanleitung',
      tr: 'Uygulama Adımları',
    },
    Icon: ListChecks,
  },
  summary: {
    labels: {
      en: 'Knowledge Summary',
      ar: 'ملخص المعرفة',
      fr: 'Synthèse des acquis',
      es: 'Resumen de conocimientos',
      de: 'Wissenszusammenfassung',
      tr: 'Bilgi Özeti',
    },
    Icon: Sparkles,
  },
};

const NODE_THEMES = [
  {
    border: 'border-[#38BDF8]/55',
    bg: 'from-[#0E2647]/95 to-[#0A1730]/95',
    badge: 'text-[#38BDF8]',
    glow: 'shadow-[0_0_24px_-6px_rgba(56,189,248,0.45)]',
  },
  {
    border: 'border-[#8B5CF6]/60',
    bg: 'from-[#23194D]/95 to-[#121030]/95',
    badge: 'text-[#C4B5FD]',
    glow: 'shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)]',
  },
  {
    border: 'border-[#F59E0B]/55',
    bg: 'from-[#332010]/90 to-[#19121E]/95',
    badge: 'text-[#FCD34D]',
    glow: 'shadow-[0_0_24px_-6px_rgba(245,158,11,0.4)]',
  },
  {
    border: 'border-[#2DD4BF]/55',
    bg: 'from-[#0D2C32]/95 to-[#0B1728]/95',
    badge: 'text-[#5EEAD4]',
    glow: 'shadow-[0_0_24px_-6px_rgba(45,212,191,0.42)]',
  },
];

const PIE_COLORS = ['#38BDF8', '#A855F7', '#B6F36A', '#F59E0B', '#EC4899', '#2DD4BF'];

const ANALOGY_BLOCK_STYLES: Record<
  NonNullable<LearningBoardAnalogyBlock['accent']>,
  {
    face: string;
    topCap: string;
    stud: string;
    badgeBorder: string;
    glow: string;
  }
> = {
  cyan: {
    face: 'from-[#0EA5E9] via-[#0284C7] to-[#0369A1]',
    topCap: 'bg-[#38BDF8]',
    stud: 'from-[#7DD3FC] to-[#0284C7]',
    badgeBorder: 'border-[#38BDF8]/70 bg-[#07213B]/95 text-[#E0F2FE]',
    glow: 'shadow-[0_14px_30px_-8px_rgba(56,189,248,0.65)]',
  },
  amber: {
    face: 'from-[#FACC15] via-[#F59E0B] to-[#D97706]',
    topCap: 'bg-[#FDE047]',
    stud: 'from-[#FEF08A] to-[#D97706]',
    badgeBorder: 'border-[#FBBF24]/75 bg-[#2A1D08]/95 text-[#FEF3C7]',
    glow: 'shadow-[0_14px_30px_-8px_rgba(245,158,11,0.65)]',
  },
  purple: {
    face: 'from-[#A855F7] via-[#7E22CE] to-[#581C87]',
    topCap: 'bg-[#C084FC]',
    stud: 'from-[#E9D5FF] to-[#7E22CE]',
    badgeBorder: 'border-[#A855F7]/75 bg-[#220E3F]/95 text-[#F3E8FF]',
    glow: 'shadow-[0_14px_30px_-8px_rgba(168,85,247,0.68)]',
  },
  lime: {
    face: 'from-[#B6F36A] via-[#65A30D] to-[#3F6212]',
    topCap: 'bg-[#D9F99D]',
    stud: 'from-[#ECFCCB] to-[#65A30D]',
    badgeBorder: 'border-[#B6F36A]/75 bg-[#12260A]/95 text-[#ECFCCB]',
    glow: 'shadow-[0_14px_30px_-8px_rgba(182,243,106,0.6)]',
  },
};

const CODE_TOKEN_RE =
  /(\/\/.*$|#.*$|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b(?:const|let|var|function|return|import|from|export|type|interface|if|else|for|while|async|await|def|class|SELECT|FROM|WHERE|true|false|null|undefined)\b|\b(?:string|number|boolean|void|Promise|Array|Record|int|float|str)\b|\b\d+(?:\.\d+)?\b)/g;

function highlightCodeLine(line: string): React.ReactNode {
  if (!line) return ' ';
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  CODE_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CODE_TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'text-[#E5E7EB]';
    if (token.startsWith('//') || token.startsWith('#')) {
      cls = 'text-[#9CA3AF] italic';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      cls = 'text-[#F472B6]';
    } else if (/^\d/.test(token)) {
      cls = 'text-[#FACC15]';
    } else if (
      /^(const|let|var|function|return|import|from|export|type|interface|if|else|for|while|async|await|def|class|SELECT|FROM|WHERE)$/.test(
        token
      )
    ) {
      cls = 'text-[#C084FC] font-semibold';
    } else if (/^(true|false|null|undefined)$/.test(token)) {
      cls = 'text-[#F472B6] font-semibold';
    } else if (/^(string|number|boolean|void|Promise|Array|Record|int|float|str)$/.test(token)) {
      cls = 'text-[#FACC15]';
    }

    parts.push(
      <span key={`${match.index}-${token}`} className={cls}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts.length > 0 ? parts : line;
}

export function InteractiveLearningBoard({
  board,
  isLiveAiBoard,
  language = 'en',
  categoryId,
  embedded = false,
  activeInspectLabel = null,
  isAnimatingFlow = false,
  revealedCount,
  activeElementIndex = -1,
  totalVisualSteps = 0,
  revealAll = true,
  onToggleRevealAll,
  onInspectElement,
  onPracticePrompt,
}: InteractiveLearningBoardProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isAr = language === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }) =>
    translateTriOrMulti(language, map);

  const meta = BOARD_TYPE_META[board.type] ?? BOARD_TYPE_META.concept;
  const TypeIcon = meta.Icon;

  const isItemRevealed = (idx: number) =>
    revealAll || typeof revealedCount !== 'number' || idx < revealedCount;

  const isItemActive = (idx: number, label?: string) =>
    (label && activeInspectLabel === label) || (!revealAll && activeElementIndex === idx);

  const handleCopyCode = () => {
    if (!board.codeExample?.code || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    void navigator.clipboard.writeText(board.codeExample.code).then(() => {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    });
  };

  const chartItems = board.chartData?.items ?? [];
  const maxChartVal = chartItems.length
    ? Math.max(...chartItems.map((i) => Math.abs(i.value)), 1)
    : 1;

  const pieSlices = board.pieData?.slices ?? [];
  const totalPieVal = pieSlices.reduce((acc, s) => acc + Math.max(0, s.value), 0) || 1;
  const hasAnalogyAndCode =
    Boolean(board.analogyBlocks && board.analogyBlocks.length > 0) &&
    Boolean(board.codeExample && board.codeExample.code);

  const interactiveHint = onInspectElement
    ? t({
        en: 'Click any diagram node, slice, or keyword to explore it with your AI Teacher',
        ar: 'اضغط على أي عنصر أو شريحة أو كلمة مفتاحية ليشرحها المعلّم بعمق',
        fr: 'Cliquez sur un nœud, une part ou un mot-clé pour l’explorer avec le Professeur IA',
        es: 'Haz clic en cualquier nodo, porción o palabra clave para explorarlo con tu Profesor IA',
        de: 'Klicke auf einen Knoten, ein Segment oder ein Stichwort für eine Vertiefung mit dem KI-Lehrer',
        tr: 'YZ Öğretmen ile keşfetmek için herhangi bir düğüm, dilim veya anahtar kelimeye tıkla',
      })
    : null;

  const hasProgressiveSteps = totalVisualSteps > 1;
  const shownStepNum =
    typeof revealedCount === 'number'
      ? Math.min(totalVisualSteps, Math.max(1, revealedCount))
      : totalVisualSteps;

  return (
    <section
      dir={dir}
      aria-label={t({
        en: 'Interactive Educational Whiteboard',
        ar: 'لوحة الشرح التعليمية التفاعلية',
        fr: 'Tableau blanc éducatif interactif',
        es: 'Pizarra educativa interactiva',
        de: 'Interaktives Lern-Whiteboard',
        tr: 'Etkileşimli Eğitim Panosu',
      })}
      className={
        embedded
          ? 'relative space-y-4 transition-all duration-300'
          : 'relative rounded-3xl border border-[#38BDF8]/40 bg-gradient-to-br from-[#0F1736]/95 via-[#0A1026]/95 to-[#151238]/95 p-5 sm:p-6 space-y-5 shadow-[0_24px_56px_-18px_rgba(56,189,248,0.32),0_0_32px_-12px_rgba(139,92,246,0.42)] transition-all duration-300'
      }
    >
      {/* Whiteboard Header (full when standalone, compact controls when embedded inside VideoSceneStage) */}
      {!embedded ? (
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#C4B5FD]">
              <span className="inline-flex items-center gap-1.5 text-[#DDD6FE]">
                <TypeIcon className="w-4 h-4 text-[#B6F36A]" aria-hidden="true" />
                <span>{meta.labels[language] ?? meta.labels.en}</span>
              </span>
              <span aria-hidden="true" className="text-[#9CA3AF]">
                ·
              </span>
              <span className={isLiveAiBoard ? 'text-[#B6F36A]' : 'text-[#9CA3AF]'}>
                {isLiveAiBoard
                  ? t({
                      en: 'AI Whiteboard Live',
                      ar: 'لوحة الشرح التفاعلية',
                      fr: 'Tableau IA en direct',
                      es: 'Pizarra IA en vivo',
                      de: 'KI-Whiteboard Live',
                      tr: 'Canlı YZ Panosu',
                    })
                  : t({
                      en: 'Lesson Blueprint',
                      ar: 'مخطط الدرس',
                      fr: 'Plan de la leçon',
                      es: 'Plano de la lección',
                      de: 'Lektionsplan',
                      tr: 'Ders Planı',
                    })}
              </span>
              {hasProgressiveSteps && !revealAll && (
                <>
                  <span aria-hidden="true" className="text-[#9CA3AF]">
                    ·
                  </span>
                  <span className="font-mono-num text-[#38BDF8]">
                    {t({
                      en: `Step ${shownStepNum} of ${totalVisualSteps}`,
                      ar: `عرض ${shownStepNum} من ${totalVisualSteps}`,
                      fr: `Étape ${shownStepNum} sur ${totalVisualSteps}`,
                      es: `Paso ${shownStepNum} de ${totalVisualSteps}`,
                      de: `Schritt ${shownStepNum} von ${totalVisualSteps}`,
                      tr: `Adım ${shownStepNum} / ${totalVisualSteps}`,
                    })}
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-lg sm:text-xl lg:text-2xl font-extrabold text-[#F3F4F6] text-balance leading-snug">
              {board.title}
            </h2>

            {board.summary && (
              <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed max-w-3xl">
                {board.summary}
              </p>
            )}
            {interactiveHint && <p className="text-[11px] text-[#9CA3AF]">{interactiveHint}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasProgressiveSteps && onToggleRevealAll && (
              <button
                type="button"
                onClick={onToggleRevealAll}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  revealAll
                    ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#38BDF8]'
                    : 'border-white/15 bg-[#121933] text-[#DDD6FE] hover:border-[#38BDF8]/55'
                }`}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {revealAll
                    ? t({
                        en: 'Progressive Sync',
                        ar: 'إظهار تدريجي',
                        fr: 'Affichage progressif',
                        es: 'Sincronización progresiva',
                        de: 'Schrittweise synchron',
                        tr: 'Aşamalı Senkron',
                      })
                    : t({
                        en: 'Reveal All',
                        ar: 'إظهار الكل',
                        fr: 'Tout afficher',
                        es: 'Mostrar todo',
                        de: 'Alles zeigen',
                        tr: 'Tümünü Göster',
                      })}
                </span>
              </button>
            )}

            {onPracticePrompt && (
              <button
                type="button"
                onClick={() =>
                  onPracticePrompt(
                    t({
                      en: `Give me a quick check question on "${board.title}"`,
                      ar: `اسألني سؤال تحقق سريع حول "${board.title}"`,
                      fr: `Pose-moi une question rapide de compréhension sur « ${board.title} »`,
                      es: `Hazme una pregunta rápida de comprobación sobre "${board.title}"`,
                      de: `Stelle mir eine kurze Verständnisfrage zu „${board.title}“`,
                      tr: `"${board.title}" hakkında hızlı bir kontrol sorusu sor`,
                    })
                  )
                }
                className="sq-glass-btn min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#F3F4F6] hover:text-[#B6F36A] whitespace-nowrap"
              >
                {t({
                  en: 'Test This Concept',
                  ar: 'اختبر فهمي',
                  fr: 'Tester ce concept',
                  es: 'Probar este concepto',
                  de: 'Konzept testen',
                  tr: 'Bu Kavramı Sına',
                })}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#C4B5FD]">
            <TypeIcon className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#DDD6FE]">
              {meta.labels[language] ?? meta.labels.en}
            </span>
            {hasProgressiveSteps && !revealAll && (
              <span className="font-mono-num text-[11px] text-[#38BDF8]">
                · {`${shownStepNum}/${totalVisualSteps}`}
              </span>
            )}
          </div>
          {hasProgressiveSteps && onToggleRevealAll && (
            <button
              type="button"
              onClick={onToggleRevealAll}
              className={`min-h-[32px] px-2.5 py-1 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                revealAll
                  ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#38BDF8]'
                  : 'border-white/15 bg-[#121933] text-[#DDD6FE] hover:border-[#38BDF8]/55'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {revealAll
                  ? t({
                      en: 'Progressive',
                      ar: 'تدريجي',
                      fr: 'Progressif',
                      es: 'Progresivo',
                      de: 'Schrittweise',
                      tr: 'Aşamalı',
                    })
                  : t({
                      en: 'Show All',
                      ar: 'إظهار الكل',
                      fr: 'Tout',
                      es: 'Todo',
                      de: 'Alle',
                      tr: 'Tümü',
                    })}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Contextual Keywords Strip */}
      {board.keywords && board.keywords.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[#9CA3AF]">
            {t({
              en: 'Key Concepts:',
              ar: 'مفاهيم مفتاحية:',
              fr: 'Concepts clés :',
              es: 'Conceptos clave:',
              de: 'Schlüsselbegriffe:',
              tr: 'Anahtar Kavramlar:',
            })}
          </span>
          {board.keywords.map((kw, idx) => {
            const highlighted = activeElementIndex >= 0 && idx === activeElementIndex % board.keywords!.length;
            const Tag = onInspectElement ? 'button' : 'span';
            return (
              <Tag
                key={`${kw}-${idx}`}
                {...(onInspectElement
                  ? {
                      type: 'button' as const,
                      onClick: () => onInspectElement(kw),
                    }
                  : {})}
                className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${
                  highlighted
                    ? 'border-[#B6F36A] bg-[#B6F36A]/15 text-[#D9F99D] shadow-[0_0_14px_-4px_rgba(182,243,106,0.75)]'
                    : 'border-[#8B5CF6]/35 bg-[#121933]/85 text-[#DDD6FE] hover:border-[#B6F36A]/60 hover:text-[#B6F36A]'
                }`}
              >
                {kw}
              </Tag>
            );
          })}
        </div>
      )}

      {/* 1. Large Progressive Process / Flowchart Nodes */}
      {board.diagramNodes && board.diagramNodes.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-stretch">
            {board.diagramNodes.map((node, idx) => {
              const revealed = isItemRevealed(idx);
              const active = isItemActive(idx, node.label);
              const theme = NODE_THEMES[idx % NODE_THEMES.length];
              const Tag = onInspectElement && revealed ? 'button' : 'div';
              const nodeIcon = pickDiagramNodeIconName(node.label, categoryId, idx);

              return (
                <div key={`${node.label}-${idx}`} className="relative flex items-stretch gap-2">
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0.25, scale: 0.96 }}
                    animate={{
                      opacity: revealed ? 1 : 0.22,
                      scale: active ? 1.02 : revealed ? 1 : 0.97,
                    }}
                    transition={{ duration: 0.25 }}
                    className="flex-1 flex"
                  >
                    <Tag
                      {...(onInspectElement && revealed
                        ? {
                            type: 'button' as const,
                            onClick: () => onInspectElement(node.label, node.role),
                          }
                        : {})}
                      className={`w-full rounded-2xl border bg-gradient-to-br p-4 flex flex-col justify-between text-start transition-all min-h-[132px] ${
                        revealed
                          ? `${theme.bg} ${
                              active
                                ? 'border-[#B6F36A] ring-2 ring-[#B6F36A]/60 shadow-[0_0_28px_-6px_rgba(182,243,106,0.65)]'
                                : `${theme.border} ${theme.glow} hover:border-[#B6F36A]/70`
                            }`
                          : 'border-dashed border-white/15 bg-[#0C1228]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 rounded-xl border border-white/10 bg-[#0A0F24]/90 flex items-center justify-center shrink-0 ${
                              revealed ? 'opacity-100' : 'opacity-30 grayscale'
                            }`}
                          >
                            <UiKitIcon name={nodeIcon} size="sm" glow={active ? 'lime' : 'purple'} />
                          </div>
                          <span
                            className={`font-mono-num text-[11px] font-bold ${
                              revealed ? theme.badge : 'text-[#6B7280]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                        </div>
                        {active && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#B6F36A]/20 text-[#B6F36A]">
                            {t({
                              en: 'Focus',
                              ar: 'الآن',
                              fr: 'Actif',
                              es: 'Foco',
                              de: 'Fokus',
                              tr: 'Odak',
                            })}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 mt-2.5">
                        <p className="font-display text-sm sm:text-base font-bold text-[#F3F4F6] leading-snug">
                          {revealed
                            ? node.label
                            : t({
                                en: `Step 0${idx + 1}`,
                                ar: `الخطوة 0${idx + 1}`,
                                fr: `Étape 0${idx + 1}`,
                                es: `Paso 0${idx + 1}`,
                                de: `Schritt 0${idx + 1}`,
                                tr: `Adım 0${idx + 1}`,
                              })}
                        </p>
                        <p className="text-xs text-[#D1D5DB] leading-relaxed">
                          {revealed
                            ? node.role
                            : t({
                                en: 'Reveals as narration continues...',
                                ar: 'سيظهر أثناء مواصلة الشرح...',
                                fr: 'Apparaît au fil de l’explication...',
                                es: 'Se revela al continuar la narración...',
                                de: 'Erscheint während der Erklärung...',
                                tr: 'Anlatım ilerledikçe görünür...',
                              })}
                        </p>
                      </div>
                    </Tag>
                  </motion.div>

                  {idx < board.diagramNodes!.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`hidden xl:flex items-center justify-center shrink-0 transition-all ${
                        revealed && isAnimatingFlow
                          ? 'text-[#B6F36A] scale-110'
                          : revealed
                            ? 'text-[#38BDF8]'
                            : 'text-[#374151]'
                      }`}
                    >
                      <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Branching Decision Flowchart (Start -> Condition? -> Yes/No -> Result) */}
      {board.decisionFlow && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-5 space-y-4">
          <div className="flex flex-col items-center gap-3">
            {/* Step 1: Start */}
            <motion.button
              type="button"
              onClick={() => onInspectElement?.(board.decisionFlow!.startLabel)}
              animate={{ opacity: isItemRevealed(0) ? 1 : 0.25 }}
              className={`px-5 py-2.5 rounded-full border font-display text-xs sm:text-sm font-bold transition-all ${
                isItemActive(0, board.decisionFlow.startLabel)
                  ? 'border-[#B6F36A] bg-[#B6F36A]/20 text-[#F3F4F6] ring-2 ring-[#B6F36A]/50'
                  : 'border-[#B6F36A]/50 bg-[#102620] text-[#D9F99D]'
              }`}
            >
              {board.decisionFlow.startLabel}
            </motion.button>

            <ArrowDown
              className={`w-4 h-4 ${isItemRevealed(1) ? 'text-[#38BDF8]' : 'text-[#374151]'}`}
              aria-hidden="true"
            />

            {/* Step 2: Condition Node */}
            <motion.button
              type="button"
              onClick={() => onInspectElement?.(board.decisionFlow!.conditionLabel)}
              animate={{ opacity: isItemRevealed(1) ? 1 : 0.25 }}
              className={`px-6 py-3 rounded-2xl border font-display text-xs sm:text-sm font-bold text-center transition-all ${
                isItemActive(1, board.decisionFlow.conditionLabel)
                  ? 'border-[#B6F36A] bg-[#8B5CF6]/35 text-white ring-2 ring-[#B6F36A]/50'
                  : 'border-[#8B5CF6]/65 bg-[#20164A] text-[#F3F4F6]'
              }`}
            >
              {board.decisionFlow.conditionLabel}
            </motion.button>

            {/* Step 3: Yes / No Branches */}
            <motion.div
              animate={{ opacity: isItemRevealed(2) ? 1 : 0.22 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl pt-1"
            >
              <button
                type="button"
                onClick={() =>
                  onInspectElement?.(
                    board.decisionFlow!.yesLabel,
                    board.decisionFlow!.yesOutcome
                  )
                }
                className="rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-3.5 text-start hover:border-[#B6F36A] transition-colors"
              >
                <span className="font-mono-num text-[11px] font-bold text-[#B6F36A]">
                  {board.decisionFlow.yesLabel}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6] mt-1">
                  {board.decisionFlow.yesOutcome}
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  onInspectElement?.(board.decisionFlow!.noLabel, board.decisionFlow!.noOutcome)
                }
                className="rounded-xl border border-rose-400/50 bg-rose-500/10 p-3.5 text-start hover:border-amber-300 transition-colors"
              >
                <span className="font-mono-num text-[11px] font-bold text-rose-300">
                  {board.decisionFlow.noLabel}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6] mt-1">
                  {board.decisionFlow.noOutcome}
                </p>
              </button>
            </motion.div>

            <ArrowDown
              className={`w-4 h-4 ${isItemRevealed(3) ? 'text-[#B6F36A]' : 'text-[#374151]'}`}
              aria-hidden="true"
            />

            {/* Step 4: Final Outcome */}
            <motion.button
              type="button"
              onClick={() => onInspectElement?.(board.decisionFlow!.resultLabel)}
              animate={{ opacity: isItemRevealed(3) ? 1 : 0.22 }}
              className={`px-6 py-2.5 rounded-xl border font-display text-xs sm:text-sm font-bold transition-all ${
                isItemActive(3, board.decisionFlow.resultLabel)
                  ? 'border-[#B6F36A] bg-[#B6F36A]/20 text-[#F3F4F6] ring-2 ring-[#B6F36A]/50'
                  : 'border-[#38BDF8]/50 bg-[#0D1F3C] text-[#E0F2FE]'
              }`}
            >
              {board.decisionFlow.resultLabel}
            </motion.button>
          </div>
        </div>
      )}

      {/* 3. Concept Map */}
      {board.conceptMap && board.conceptMap.branches.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-5 space-y-4">
          <div className="flex justify-center">
            <div className="px-5 py-2.5 rounded-full border border-[#B6F36A]/65 bg-gradient-to-r from-[#5B21B6]/55 to-[#2563EB]/45 text-sm sm:text-base font-display font-bold text-[#F3F4F6] shadow-[0_0_28px_-6px_rgba(139,92,246,0.75)] text-center">
              {board.conceptMap.center}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {board.conceptMap.branches.map((branch, idx) => {
              const revealed = isItemRevealed(idx);
              const active = isItemActive(idx, branch.label);
              const Tag = onInspectElement && revealed ? 'button' : 'div';
              return (
                <motion.div
                  key={`${branch.label}-${idx}`}
                  animate={{ opacity: revealed ? 1 : 0.22, scale: active ? 1.02 : 1 }}
                  transition={{ duration: 0.24 }}
                >
                  <Tag
                    {...(onInspectElement && revealed
                      ? {
                          type: 'button' as const,
                          onClick: () => onInspectElement(branch.label, branch.detail),
                        }
                      : {})}
                    className={`w-full h-full rounded-2xl border p-4 space-y-1.5 text-start transition-all ${
                      active
                        ? 'border-[#B6F36A] bg-[#8B5CF6]/25 ring-2 ring-[#B6F36A]/60'
                        : revealed
                          ? 'border-[#8B5CF6]/35 bg-[#121933]/90 hover:border-[#B6F36A]/55'
                          : 'border-dashed border-white/15 bg-[#0C1228]/55'
                    }`}
                  >
                    <p className="font-display text-xs sm:text-sm font-bold text-[#B6F36A]">
                      {revealed
                        ? branch.label
                        : t({
                            en: `Concept 0${idx + 1}`,
                            ar: `فكرة 0${idx + 1}`,
                            fr: `Concept 0${idx + 1}`,
                            es: `Concepto 0${idx + 1}`,
                            de: `Konzept 0${idx + 1}`,
                            tr: `Kavram 0${idx + 1}`,
                          })}
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#D1D5DB] leading-relaxed">
                      {revealed
                        ? branch.detail
                        : t({
                            en: 'Reveals as narration reaches this branch...',
                            ar: 'يُكشف مع تقدّم الشرح الصوتي...',
                            fr: 'Se dévoile pendant l’explication...',
                            es: 'Se revela cuando la narración llega aquí...',
                            de: 'Wird beim Erreichen dieses Zweigs sichtbar...',
                            tr: 'Anlatım bu dala ulaştığında görünür...',
                          })}
                    </p>
                  </Tag>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Timeline / Milestones */}
      {board.timeline && board.timeline.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {board.timeline.map((item, idx) => {
              const revealed = isItemRevealed(idx);
              const active = isItemActive(idx, item.title);
              const Tag = onInspectElement && revealed ? 'button' : 'div';
              return (
                <motion.div
                  key={`${item.marker}-${idx}`}
                  animate={{ opacity: revealed ? 1 : 0.22, y: revealed ? 0 : 4 }}
                  transition={{ duration: 0.25 }}
                >
                  <Tag
                    {...(onInspectElement && revealed
                      ? {
                          type: 'button' as const,
                          onClick: () => onInspectElement(item.title, item.detail),
                        }
                      : {})}
                    className={`w-full h-full rounded-2xl border p-4 text-start space-y-2 transition-all ${
                      active
                        ? 'border-[#B6F36A] bg-[#8B5CF6]/25 ring-2 ring-[#B6F36A]/60'
                        : revealed
                          ? 'border-[#38BDF8]/40 bg-[#111936]/90 hover:border-[#B6F36A]/55'
                          : 'border-dashed border-white/15 bg-[#0C1228]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num inline-block px-2 py-0.5 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[11px] font-bold text-[#7DD3FC]">
                        {item.marker}
                      </span>
                      <UiKitIcon name="icon-calendar" size="xs" glow="cyan" />
                    </div>
                    <p className="font-display text-sm font-bold text-[#F3F4F6]">
                      {revealed ? item.title : '...'}
                    </p>
                    <p className="text-xs text-[#D1D5DB] leading-relaxed">
                      {revealed
                        ? item.detail
                        : t({
                            en: 'Pending narration...',
                            ar: 'قيد الكشف...',
                            fr: 'En attente...',
                            es: 'Narración pendiente...',
                            de: 'Wartet auf Erklärung...',
                            tr: 'Anlatım bekleniyor...',
                          })}
                    </p>
                  </Tag>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Dual Bar + Trend-Line Data Chart (SVG + Interactive Bars) */}
      {chartItems.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <UiKitIcon name="icon-chart" size="sm" glow="cyan" />
              <p className="font-display text-sm sm:text-base font-bold text-[#F3F4F6] truncate">
                {board.chartData?.title}
              </p>
            </div>
            {board.chartData?.unit && (
              <span className="font-mono-num text-xs text-[#C4B5FD] shrink-0">
                {board.chartData.unit}
              </span>
            )}
          </div>

          <div className="relative pt-5 pb-2">
            {/* Trend Line SVG Overlay when enabled or >= 3 items */}
            {(board.chartData?.showTrendLine ?? chartItems.length >= 3) && chartItems.length >= 2 && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 50"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-5 bottom-8 w-full h-[140px] z-10"
              >
                <polyline
                  fill="none"
                  stroke="#B6F36A"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartItems
                    .map((item, idx) => {
                      if (!isItemRevealed(idx)) return null;
                      const x = ((idx + 0.5) / chartItems.length) * 100;
                      const y = 46 - Math.max(8, (Math.abs(item.value) / maxChartVal) * 38);
                      return `${x.toFixed(2)},${y.toFixed(2)}`;
                    })
                    .filter(Boolean)
                    .join(' ')}
                />
              </svg>
            )}

            <div
              className="grid gap-3 items-end h-[168px]"
              style={{
                gridTemplateColumns: `repeat(${chartItems.length}, minmax(0, 1fr))`,
              }}
            >
              {chartItems.map((item, idx) => {
                const revealed = isItemRevealed(idx);
                const active = isItemActive(idx, item.label);
                const pct = Math.max(12, Math.round((Math.abs(item.value) / maxChartVal) * 100));
                const Tag = onInspectElement && revealed ? 'button' : 'div';

                return (
                  <Tag
                    key={`${item.label}-${idx}`}
                    {...(onInspectElement && revealed
                      ? {
                          type: 'button' as const,
                          onClick: () =>
                            onInspectElement(
                              item.label,
                              `${item.value}${board.chartData?.unit ? ` ${board.chartData.unit}` : ''}`
                            ),
                        }
                      : {})}
                    className="h-full flex flex-col items-center justify-end gap-2 group focus:outline-none"
                  >
                    <span
                      className={`font-mono-num text-xs font-bold transition-opacity ${
                        revealed
                          ? active || item.highlight
                            ? 'text-[#B6F36A]'
                            : 'text-[#E5E7EB]'
                          : 'opacity-25 text-[#6B7280]'
                      }`}
                    >
                      {revealed ? `${item.value}${board.chartData?.unit ? board.chartData.unit : ''}` : '--'}
                    </span>
                    <div className="w-full max-w-[68px] flex-1 flex items-end justify-center bg-[#121936]/70 rounded-xl p-1 border border-white/5">
                      <motion.div
                        initial={false}
                        animate={{ height: revealed ? `${pct}%` : '8%' }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className={`w-full rounded-lg transition-all ${
                          active
                            ? 'bg-gradient-to-t from-[#8B5CF6] to-[#B6F36A] ring-2 ring-[#B6F36A]'
                            : item.highlight
                              ? 'bg-gradient-to-t from-[#38BDF8] to-[#B6F36A]'
                              : 'bg-gradient-to-t from-[#6D28D9] via-[#8B5CF6] to-[#38BDF8]'
                        } ${revealed ? 'opacity-100' : 'opacity-25'}`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#D1D5DB] truncate max-w-full group-hover:text-[#B6F36A]">
                      {item.label}
                    </span>
                  </Tag>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. Technical Architecture Stack */}
      {board.architectureLayers && board.architectureLayers.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#070B19]/90 p-4 sm:p-5 space-y-2.5">
          <div className="space-y-2">
            {board.architectureLayers.map((layer, idx) => {
              const revealed = isItemRevealed(idx);
              const active = isItemActive(idx, layer.layer);
              const Tag = onInspectElement && revealed ? 'button' : 'div';
              return (
                <motion.div
                  key={`${layer.layer}-${idx}`}
                  animate={{ opacity: revealed ? 1 : 0.22 }}
                  transition={{ duration: 0.25 }}
                >
                  <Tag
                    {...(onInspectElement && revealed
                      ? {
                          type: 'button' as const,
                          onClick: () => onInspectElement(layer.layer, layer.role),
                        }
                      : {})}
                    className={`w-full rounded-xl border p-3.5 space-y-1.5 text-start transition-all ${
                      active
                        ? 'border-[#B6F36A] bg-[#8B5CF6]/25 ring-1 ring-[#B6F36A]/60'
                        : revealed
                          ? 'border-[#8B5CF6]/35 bg-[#121933]/90 hover:border-[#B6F36A]/55'
                          : 'border-dashed border-white/15 bg-[#0C1228]/55'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-display text-xs sm:text-sm font-bold text-[#F3F4F6]">
                        <UiKitIcon
                          name={idx % 2 === 0 ? 'icon-layers' : 'icon-database'}
                          size="xs"
                          glow="purple"
                        />
                        <span>{layer.layer}</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {layer.components.map((comp, cIdx) => (
                          <span
                            key={cIdx}
                            className="font-mono-num text-[10px] px-2 py-0.5 rounded-md border border-[#B6F36A]/35 bg-[#B6F36A]/10 text-[#D9F99D]"
                          >
                            {comp}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#D1D5DB] leading-relaxed">
                      {revealed
                        ? layer.role
                        : t({
                            en: 'Reveals during narration...',
                            ar: 'قيد الكشف...',
                            fr: 'Apparaît pendant la narration...',
                            es: 'Se revela durante la narración...',
                            de: 'Erscheint während der Erklärung...',
                            tr: 'Anlatım sırasında görünür...',
                          })}
                    </p>
                  </Tag>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. Comparison Table */}
      {board.comparison &&
        board.comparison.headers.length > 0 &&
        board.comparison.rows.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#070B19]/90 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-white/10 bg-[#141B36]">
                    {board.comparison.headers.map((header, idx) => (
                      <th
                        key={idx}
                        className="px-4 py-2.5 font-display font-bold text-[#DDD6FE] whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {board.comparison.rows.map((row, rIdx) => {
                    const revealed = isItemRevealed(rIdx);
                    const active = isItemActive(rIdx, row[0]);
                    return (
                      <tr
                        key={rIdx}
                        onClick={() => revealed && onInspectElement?.(row[0] ?? '', row[1])}
                        className={`border-b border-white/5 last:border-b-0 transition-opacity ${
                          revealed ? 'opacity-100' : 'opacity-25'
                        } ${active ? 'bg-[#8B5CF6]/20' : onInspectElement && revealed ? 'hover:bg-white/5 cursor-pointer' : ''}`}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 align-top leading-relaxed ${
                              cIdx === 0 ? 'font-semibold text-[#F3F4F6]' : 'text-[#D1D5DB]'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* 8. Ordered Workflow / Practice Steps (only when no primary visual nodes/chart/map/timeline are overriding) */}
      {board.steps &&
        board.steps.length > 0 &&
        !board.diagramNodes?.length &&
        !board.timeline?.length &&
        !board.decisionFlow && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {board.steps.map((s, idx) => {
              const revealed = isItemRevealed(idx);
              const active = isItemActive(idx, s.title);
              const Tag = onInspectElement && revealed ? 'button' : 'div';
              return (
                <motion.div
                  key={`${s.step}-${idx}`}
                  animate={{ opacity: revealed ? 1 : 0.24 }}
                >
                  <Tag
                    {...(onInspectElement && revealed
                      ? {
                          type: 'button' as const,
                          onClick: () => onInspectElement(s.title, s.detail),
                        }
                      : {})}
                    className={`w-full h-full rounded-xl border px-4 py-3 flex items-start gap-3 text-start transition-colors ${
                      active
                        ? 'border-[#B6F36A] bg-[#8B5CF6]/20 ring-1 ring-[#B6F36A]/60'
                        : 'border-white/10 bg-[#121933]/80 hover:border-[#8B5CF6]/55'
                    }`}
                  >
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#8B5CF6]/25 border border-[#8B5CF6]/45 text-[#DDD6FE] shrink-0 mt-0.5">
                      {s.step || `0${idx + 1}`}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6]">{s.title}</p>
                      <p className="text-xs text-[#D1D5DB] mt-0.5 leading-relaxed">{s.detail}</p>
                    </div>
                  </Tag>
                </motion.div>
              );
            })}
          </div>
        )}

      {/* 8.5. Interactive 3D Analogy Blocks + macOS Code Window (Side-by-Side when both present) */}
      {(board.analogyBlocks?.length || (board.codeExample && board.codeExample.code)) && (
        <div
          className={
            hasAnalogyAndCode
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-center'
              : 'space-y-4'
          }
        >
          {board.analogyBlocks && board.analogyBlocks.length > 0 && (
            <div
              dir={dir}
              className={`${
                hasAnalogyAndCode ? 'lg:col-span-6' : ''
              } rounded-2xl border border-[#8B5CF6]/35 bg-[#080E25]/85 p-4 sm:p-5 flex flex-col items-center justify-center`}
            >
              <div className="flex flex-wrap sm:flex-nowrap items-end justify-center gap-3 sm:gap-4 w-full">
                {board.analogyBlocks.map((block, idx) => {
                  const revealed = isItemRevealed(idx);
                  const active = isItemActive(idx, block.label);
                  const accentKey: NonNullable<LearningBoardAnalogyBlock['accent']> =
                    block.accent ??
                    (['cyan', 'amber', 'purple', 'lime'] as const)[idx % 4];
                  const st = ANALOGY_BLOCK_STYLES[accentKey] ?? ANALOGY_BLOCK_STYLES.cyan;

                  return (
                    <motion.button
                      key={`${block.label}-${idx}`}
                      type="button"
                      onClick={() =>
                        onInspectElement?.(
                          block.label,
                          `${block.badge}${block.sublabel ? ` — ${block.sublabel}` : ''}`
                        )
                      }
                      initial={prefersReducedMotion ? false : { opacity: 0.25, y: 10 }}
                      animate={{
                        opacity: revealed ? 1 : 0.25,
                        y: active ? -4 : 0,
                        scale: active ? 1.05 : 1,
                      }}
                      transition={{ duration: 0.25, delay: idx * 0.06 }}
                      className="flex flex-col items-center gap-2.5 group focus:outline-none min-w-[92px] sm:min-w-[108px]"
                    >
                      {/* Floating Value Callout Tag */}
                      <span
                        dir="ltr"
                        className={`relative px-3 py-1 rounded-xl border font-mono-num text-xs sm:text-sm font-bold shadow-lg transition-transform group-hover:scale-105 ${st.badgeBorder}`}
                      >
                        {block.badge}
                      </span>

                      {/* 3D LEGO-Style Studs + Glossy Block Body */}
                      <div className="relative w-full">
                        <div className="flex justify-center gap-2.5 px-3 -mb-1 relative z-10">
                          <span
                            className={`w-6 h-2.5 rounded-t-md bg-gradient-to-b ${st.stud} border-t border-white/40`}
                          />
                          <span
                            className={`w-6 h-2.5 rounded-t-md bg-gradient-to-b ${st.stud} border-t border-white/40`}
                          />
                        </div>
                        <div
                          className={`rounded-2xl bg-gradient-to-b ${st.face} px-3 py-4 text-center border-t border-white/35 ${st.glow} ${
                            active ? 'ring-2 ring-[#B6F36A]' : ''
                          }`}
                        >
                          <p className="font-display text-sm sm:text-base font-extrabold text-white drop-shadow-sm">
                            {block.label}
                          </p>
                          {block.sublabel && (
                            <p className="text-[11px] font-semibold text-white/90 mt-0.5">
                              {block.sublabel}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 w-4/5 rounded-full bg-gradient-to-r from-[#38BDF8]/25 via-[#8B5CF6]/45 to-[#38BDF8]/25 blur-[1px]"
              />
            </div>
          )}

          {board.codeExample && board.codeExample.code && (
            <div
              dir="ltr"
              className={`${
                hasAnalogyAndCode ? 'lg:col-span-6' : ''
              } rounded-2xl border border-[#38BDF8]/45 bg-[#060918]/95 overflow-hidden text-left shadow-[0_18px_40px_-14px_rgba(56,189,248,0.38)]`}
            >
              {/* macOS Window Title Bar */}
              <div className="px-4 py-2.5 border-b border-white/10 bg-gradient-to-r from-[#131B38] to-[#0D132B] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border border-[#38BDF8]/30 bg-[#0A132B] min-w-0">
                    <UiKitIcon name="icon-code" size="xs" glow="cyan" />
                    <span className="text-xs font-semibold text-[#F3F4F6] truncate">
                      {board.codeExample.title}
                    </span>
                  </div>
                  <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-md bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-[#DDD6FE] shrink-0">
                    {board.codeExample.language}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="text-xs text-[#9CA3AF] hover:text-[#B6F36A] inline-flex items-center gap-1 shrink-0 min-h-[28px] px-2 rounded-lg hover:bg-white/5"
                >
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-[#B6F36A]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedCode
                      ? t({
                          en: 'Copied',
                          ar: 'تم النسخ',
                          fr: 'Copié',
                          es: 'Copiado',
                          de: 'Kopiert',
                          tr: 'Kopyalandı',
                        })
                      : t({
                          en: 'Copy',
                          ar: 'نسخ',
                          fr: 'Copier',
                          es: 'Copiar',
                          de: 'Kopieren',
                          tr: 'Kopyala',
                        })}
                  </span>
                </button>
              </div>

              {/* Line-Numbered Syntax-Highlighted Code */}
              <div className="p-4 overflow-x-auto font-mono text-xs sm:text-[13px] leading-relaxed space-y-1">
                {board.codeExample.code.split('\n').map((line, lIdx) => (
                  <div key={lIdx} className="flex items-start gap-4">
                    <span className="select-none font-mono-num text-[#6B7280] w-5 text-right shrink-0">
                      {lIdx + 1}
                    </span>
                    <code className="whitespace-pre text-[#E5E7EB]">
                      {highlightCodeLine(line)}
                    </code>
                  </div>
                ))}
              </div>

              {board.codeExample.caption && (
                <p className="px-4 py-2 border-t border-white/10 text-xs text-[#9CA3AF] bg-[#0B1024]">
                  {board.codeExample.caption}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* 9. Interactive SVG Pie / Donut Chart (when pieData is provided) */}
      {pieSlices.length > 0 && (
        <div className="rounded-2xl border border-[#8B5CF6]/35 bg-[#070B19]/90 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <UiKitIcon name="icon-pie-chart" size="sm" glow="purple" />
              <p className="font-display text-sm sm:text-base font-bold text-[#F3F4F6] truncate">
                {board.pieData?.title}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5 flex items-center justify-center">
              <svg viewBox="0 0 180 180" className="w-44 h-44 sm:w-48 sm:h-48 drop-shadow-[0_12px_28px_rgba(139,92,246,0.35)]">
                <circle
                  cx="90"
                  cy="90"
                  r="58"
                  fill="none"
                  stroke="#131B36"
                  strokeWidth="26"
                />
                {(() => {
                  const r = 58;
                  const circumference = 2 * Math.PI * r;
                  let offsetAccum = 0;
                  return pieSlices.map((slice, idx) => {
                    const pct = Math.max(0, slice.value) / totalPieVal;
                    const dash = pct * circumference;
                    const gap = Math.max(0, circumference - dash);
                    const strokeDashoffset = -offsetAccum;
                    offsetAccum += dash;
                    const color = PIE_COLORS[idx % PIE_COLORS.length];
                    const revealed = isItemRevealed(idx);
                    const active = isItemActive(idx, slice.label);

                    return (
                      <circle
                        key={`${slice.label}-${idx}`}
                        cx="90"
                        cy="90"
                        r={r}
                        fill="none"
                        stroke={color}
                        strokeWidth={active ? 30 : 26}
                        strokeDasharray={`${dash.toFixed(2)} ${gap.toFixed(2)}`}
                        strokeDashoffset={strokeDashoffset.toFixed(2)}
                        transform="rotate(-90 90 90)"
                        className="cursor-pointer transition-all duration-300"
                        style={{ opacity: revealed ? 1 : 0.2 }}
                        onClick={() =>
                          onInspectElement?.(
                            slice.label,
                            `${Math.round(pct * 100)}%${slice.detail ? ` — ${slice.detail}` : ''}`
                          )
                        }
                      />
                    );
                  });
                })()}
                <text
                  x="90"
                  y="86"
                  textAnchor="middle"
                  className="fill-[#F3F4F6] font-display text-lg font-extrabold"
                >
                  {pieSlices.length}
                </text>
                <text
                  x="90"
                  y="104"
                  textAnchor="middle"
                  className="fill-[#9CA3AF] text-[10px]"
                >
                  {t({
                    en: 'Parts',
                    ar: 'أجزاء',
                    fr: 'Parts',
                    es: 'Partes',
                    de: 'Teile',
                    tr: 'Parçalar',
                  })}
                </text>
              </svg>
            </div>

            <div className="md:col-span-7 space-y-2">
              {pieSlices.map((slice, idx) => {
                const pct = Math.round((Math.max(0, slice.value) / totalPieVal) * 100);
                const color = PIE_COLORS[idx % PIE_COLORS.length];
                const revealed = isItemRevealed(idx);
                const active = isItemActive(idx, slice.label);
                return (
                  <button
                    key={`${slice.label}-${idx}`}
                    type="button"
                    onClick={() =>
                      onInspectElement?.(
                        slice.label,
                        `${pct}%${slice.detail ? ` — ${slice.detail}` : ''}`
                      )
                    }
                    className={`w-full text-start rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all ${
                      active
                        ? 'border-[#B6F36A] bg-[#8B5CF6]/20 ring-1 ring-[#B6F36A]/60'
                        : 'border-white/10 bg-[#101733]/85 hover:border-[#38BDF8]/55'
                    } ${revealed ? 'opacity-100' : 'opacity-30'}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#F3F4F6] truncate">
                          {slice.label}
                        </p>
                        {slice.detail && (
                          <p className="text-[11px] text-[#9CA3AF] truncate">{slice.detail}</p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-num text-xs sm:text-sm font-extrabold text-[#B6F36A] shrink-0 tabular-nums">
                      {pct}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 10. Bottom "In Short / ببساطة / En bref" Highlight Pill Bar (hidden when embedded in VideoSceneStage) */}
      {!embedded && (board.inShort || (board.keyTakeaways && board.keyTakeaways.length > 0)) && (
        <div className="rounded-2xl border border-[#B6F36A]/35 bg-gradient-to-r from-[#111E2B]/90 via-[#121636]/90 to-[#141A3B]/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#B6F36A] text-[#0B0F1E] text-xs font-extrabold whitespace-nowrap shrink-0 self-start sm:self-center">
            {t({
              en: 'In Short',
              ar: 'ببساطة',
              fr: 'En bref',
              es: 'En resumen',
              de: 'Kurz gesagt',
              tr: 'Özetle',
            })}
          </span>
          <p className="text-xs sm:text-sm text-[#E5E7EB] leading-relaxed">
            {board.inShort || board.keyTakeaways?.[0]}
          </p>
        </div>
      )}
    </section>
  );
}
