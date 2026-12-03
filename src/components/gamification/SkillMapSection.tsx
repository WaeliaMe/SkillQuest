import React, { useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Info,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedRankTier, QUESTS, XP_PER_LEVEL } from '../../data/catalog';
import { normalizeCategoryId } from '../../data/taxonomy';
import { getUiCopy, translateDifficulty, translateDay } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { LearningLanguage, SkillCategoryId } from '../../types/skillquest';
import {
  AssetIcon,
  AssetIconName,
  PlatformStage,
} from '../ui/AssetKitPrimitives';
import { SectionBackdrop } from '../ui/SectionBackdrop';
import { LevelEmblem } from './LevelEmblem';
import { XpProgressTrack } from './XpProgressTrack';

type TimeRange = '7D' | '30D' | '90D' | 'All';

interface SkillAxisItem {
  id: string;
  label: string;
  shortLabel: string;
  categoryId: SkillCategoryId | 'problem-solving';
  score: number;
  questsCompleted: number;
  asset: AssetIconName;
  recommendedQuestId: string;
}

const MASTERY_TIERS: {
  id: 'expert' | 'advanced' | 'intermediate' | 'beginner';
  labels: Record<LearningLanguage, string>;
  range: string;
  min: number;
  max: number;
  asset: AssetIconName;
  glow: 'gold' | 'purple' | 'lime';
}[] = [
  {
    id: 'expert',
    labels: { en: 'Expert', ar: 'خبير', fr: 'Expert', es: 'Experto', de: 'Experte', tr: 'Uzman' },
    range: '85 – 100%',
    min: 85,
    max: 100,
    asset: 'crown',
    glow: 'gold',
  },
  {
    id: 'advanced',
    labels: { en: 'Advanced', ar: 'متقدم', fr: 'Avancé', es: 'Avanzado', de: 'Fortgeschritten', tr: 'İleri' },
    range: '70 – 84%',
    min: 70,
    max: 84,
    asset: 'badge-ribbon',
    glow: 'purple',
  },
  {
    id: 'intermediate',
    labels: { en: 'Intermediate', ar: 'متوسط', fr: 'Intermédiaire', es: 'Intermedio', de: 'Mittelstufe', tr: 'Orta' },
    range: '50 – 69%',
    min: 50,
    max: 69,
    asset: 'verified-shield',
    glow: 'lime',
  },
  {
    id: 'beginner',
    labels: { en: 'Beginner', ar: 'مبتدئ', fr: 'Débutant', es: 'Principiante', de: 'Anfänger', tr: 'Başlangıç' },
    range: '0 – 49%',
    min: 0,
    max: 49,
    asset: 'learn-books',
    glow: 'purple',
  },
];

function HexSkillNode({
  axis,
  selected,
  onSelect,
  positionClass,
  align = 'center',
}: {
  axis: SkillAxisItem;
  selected: boolean;
  onSelect: () => void;
  positionClass: string;
  align?: 'center' | 'left' | 'right';
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col items-center text-center focus:outline-none transition-transform duration-200 hover:scale-105 ${positionClass}`}
    >
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
        <svg
          viewBox="0 0 72 72"
          fill="none"
          className="absolute inset-0 w-full h-full transition-all duration-300"
          style={{
            filter: selected
              ? 'drop-shadow(0 0 16px rgba(182, 243, 106, 0.55))'
              : 'drop-shadow(0 0 12px rgba(139, 92, 246, 0.5))',
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`hex-${uid}`} x1="8" y1="8" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={selected ? '#D9F99D' : '#DDD6FE'} />
              <stop offset="55%" stopColor={selected ? '#B6F36A' : '#8B5CF6'} />
              <stop offset="100%" stopColor={selected ? '#65A30D' : '#4C1D95'} />
            </linearGradient>
          </defs>
          <path
            d="M36 4l27 15.6v32.8L36 68 9 52.4V19.6L36 4z"
            fill="#151B34"
            fillOpacity="0.92"
            stroke={`url(#hex-${uid})`}
            strokeWidth={selected ? '3' : '2.2'}
            strokeLinejoin="round"
          />
          <path
            d="M36 9.5l22.5 13v27L36 62.5 13.5 49.5v-27l22.5-13z"
            stroke="#C4B5FD"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
        </svg>
        <AssetIcon
          name={axis.asset}
          size="sm"
          glow={selected ? 'lime' : 'purple'}
          className="relative z-10"
        />
      </div>

      <div
        className={`mt-1.5 flex flex-col ${
          align === 'left'
            ? 'sm:items-end sm:text-right'
            : align === 'right'
            ? 'sm:items-start sm:text-left'
            : 'items-center text-center'
        }`}
      >
        <span className="text-[11px] sm:text-xs font-semibold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors leading-tight max-w-[116px]">
          {axis.shortLabel}
        </span>
        <span
          className={`mt-1 font-mono-num text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors ${
            selected
              ? 'bg-[#B6F36A] text-[#0B0F1E] shadow-[0_0_14px_rgba(182,243,106,0.7)]'
              : 'bg-[#B6F36A]/90 text-[#0B0F1E]'
          }`}
        >
          {axis.score}%
        </span>
      </div>
    </button>
  );
}

export function SkillMapSection() {
  const { profile, levelInfo, navigate, preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const isAr = preferredLanguage === 'ar';
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }): T =>
    translateTriOrMulti(preferredLanguage, map);
  const localizedRank = getLocalizedRankTier(levelInfo.rank, preferredLanguage);

  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [selectedAxisId, setSelectedAxisId] = useState<string>('artificial-intelligence');
  const [previewSampleOnFresh, setPreviewSampleOnFresh] = useState(false);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');

  const isFreshEmpty =
    profile.personaId === 'fresh' &&
    profile.completedQuestIds.length === 0 &&
    profile.skillsProgress.length === 0;

  const usingSampleDemo = isFreshEmpty && previewSampleOnFresh;

  // Compute the 6 Skill Map axes directly from user profile data (or clearly flagged demo preview)
  const axes: SkillAxisItem[] = useMemo(() => {
    const findSkillEntry = (catId: SkillCategoryId) =>
      profile.skillsProgress.find((s) => normalizeCategoryId(s.categoryId) === catId);

    const getCategoryScore = (catId: SkillCategoryId, fallbackIfAssessed: number) => {
      if (usingSampleDemo) {
        const sampleMap: Partial<Record<SkillCategoryId, number>> = {
          'artificial-intelligence': 76,
          'digital-marketing': 58,
          'entrepreneurship-pm': 52,
          'programming-software': 46,
          'languages-communication': 68,
        };
        return sampleMap[catId] ?? 50;
      }

      const skillEntry = findSkillEntry(catId);
      const questsInCat = QUESTS.filter((q) => q.categoryId === catId);
      const completedInCat = questsInCat.filter((q) =>
        profile.completedQuestIds.includes(q.id)
      ).length;
      const checklistBonus = questsInCat.reduce(
        (acc, q) =>
          acc +
          (profile.completedQuestIds.includes(q.id)
            ? 0
            : (profile.questChecklist[q.id]?.length ?? 0) * 7),
        0
      );

      if (skillEntry) {
        return Math.min(100, skillEntry.proficiency + checklistBonus);
      }

      const baseline = profile.assessmentResult ? fallbackIfAssessed : 0;
      return Math.min(100, baseline + completedInCat * 28 + checklistBonus);
    };

    const problemSolvingScore = usingSampleDemo
      ? 72
      : Math.min(
          100,
          profile.completedQuestIds.length * 14 +
            profile.portfolioProjects.length * 6 +
            (profile.assessmentResult ? 12 : 0)
        );

    const nextQuestForCat = (catId: SkillCategoryId) =>
      QUESTS.find((q) => q.categoryId === catId && !profile.completedQuestIds.includes(q.id))?.id ??
      QUESTS.find((q) => q.categoryId === catId)?.id ??
      QUESTS[0].id;

    return [
      {
        id: 'artificial-intelligence',
        label: t({ en: 'Artificial Intelligence', ar: 'الذكاء الاصطناعي', fr: 'Intelligence Artificielle', es: 'Inteligencia Artificial', de: 'Künstliche Intelligenz', tr: 'Yapay Zeka' }),
        shortLabel: t({ en: 'AI & Prompts', ar: 'الذكاء والأوامر', fr: 'IA & Prompts', es: 'IA y Prompts', de: 'KI & Prompts', tr: 'YZ & İstemler' }),
        categoryId: 'artificial-intelligence',
        score: getCategoryScore('artificial-intelligence', 18),
        questsCompleted: findSkillEntry('artificial-intelligence')?.questsCompleted ?? 0,
        asset: 'ai-brain-chip',
        recommendedQuestId: nextQuestForCat('artificial-intelligence'),
      },
      {
        id: 'digital-marketing',
        label: t({ en: 'Digital Marketing', ar: 'التسويق الرقمي', fr: 'Marketing Digital', es: 'Marketing Digital', de: 'Digitales Marketing', tr: 'Dijital Pazarlama' }),
        shortLabel: t({ en: 'Marketing', ar: 'التسويق', fr: 'Marketing', es: 'Marketing', de: 'Marketing', tr: 'Pazarlama' }),
        categoryId: 'digital-marketing',
        score: getCategoryScore('digital-marketing', 14),
        questsCompleted: findSkillEntry('digital-marketing')?.questsCompleted ?? 0,
        asset: 'rocket',
        recommendedQuestId: nextQuestForCat('digital-marketing'),
      },
      {
        id: 'entrepreneurship-pm',
        label: t({ en: 'Business Management', ar: 'إدارة الأعمال', fr: 'Gestion d’entreprise', es: 'Gestión Empresarial', de: 'Unternehmensführung', tr: 'İş Yönetimi' }),
        shortLabel: t({ en: 'Business Mgmt', ar: 'إدارة الأعمال', fr: 'Gestion', es: 'Gestión', de: 'Management', tr: 'İş Yönetimi' }),
        categoryId: 'entrepreneurship-pm',
        score: getCategoryScore('entrepreneurship-pm', 12),
        questsCompleted: findSkillEntry('entrepreneurship-pm')?.questsCompleted ?? 0,
        asset: 'growth-pedestal',
        recommendedQuestId: nextQuestForCat('entrepreneurship-pm'),
      },
      {
        id: 'programming-software',
        label: t({ en: 'Programming & Software', ar: 'البرمجة والبرمجيات', fr: 'Programmation', es: 'Programación', de: 'Programmierung', tr: 'Programlama' }),
        shortLabel: t({ en: 'Programming', ar: 'البرمجة', fr: 'Code & API', es: 'Código', de: 'Software', tr: 'Yazılım' }),
        categoryId: 'programming-software',
        score: getCategoryScore('programming-software', 16),
        questsCompleted: findSkillEntry('programming-software')?.questsCompleted ?? 0,
        asset: 'code-laptop',
        recommendedQuestId: nextQuestForCat('programming-software'),
      },
      {
        id: 'problem-solving',
        label: t({ en: 'Problem Solving', ar: 'حل المشكلات', fr: 'Résolution de problèmes', es: 'Resolución', de: 'Problemlösung', tr: 'Problem Çözme' }),
        shortLabel: t({ en: 'Problem Solving', ar: 'حل المشكلات', fr: 'Résolution', es: 'Resolución', de: 'Problemlösung', tr: 'Problem Çözme' }),
        categoryId: 'problem-solving',
        score: problemSolvingScore,
        questsCompleted: profile.completedQuestIds.length,
        asset: 'target-growth',
        recommendedQuestId:
          QUESTS.find((q) => !profile.completedQuestIds.includes(q.id))?.id ?? QUESTS[0].id,
      },
      {
        id: 'languages-communication',
        label: t({ en: 'Languages & Communication', ar: 'اللغات والتواصل', fr: 'Langues & Comm.', es: 'Idiomas', de: 'Sprachen', tr: 'Diller' }),
        shortLabel: t({ en: 'Languages', ar: 'اللغات', fr: 'Langues', es: 'Idiomas', de: 'Sprachen', tr: 'Diller' }),
        categoryId: 'languages-communication',
        score: getCategoryScore('languages-communication', 15),
        questsCompleted: findSkillEntry('languages-communication')?.questsCompleted ?? 0,
        asset: 'chat-bubbles',
        recommendedQuestId: nextQuestForCat('languages-communication'),
      },
    ];
  }, [
    preferredLanguage,
    profile.assessmentResult,
    profile.completedQuestIds,
    profile.portfolioProjects.length,
    profile.questChecklist,
    profile.skillsProgress,
    usingSampleDemo,
  ]);

  const overallMastery = useMemo(() => {
    const sum = axes.reduce((acc, a) => acc + a.score, 0);
    return Math.round(sum / axes.length);
  }, [axes]);

  const nextMasteryMilestone = useMemo(() => {
    if (overallMastery < 50) return 50;
    if (overallMastery < 70) return 70;
    if (overallMastery < 85) return 85;
    return 100;
  }, [overallMastery]);

  const topStrengths = useMemo(
    () => [...axes].sort((a, b) => b.score - a.score).slice(0, 3),
    [axes]
  );

  const skillFocusList = useMemo(
    () =>
      [...axes]
        .sort((a, b) => a.score - b.score)
        .slice(0, 2)
        .map((axis) => ({
          ...axis,
          potentialGain: Math.max(8, Math.min(35, Math.round((100 - axis.score) * 0.45))),
        })),
    [axes]
  );

  const selectedAxis = axes.find((a) => a.id === selectedAxisId) ?? axes[0];

  // Dynamic Growth Trend bars responsive to 7D / 30D / 90D / All and actual user XP
  const trendData = useMemo(() => {
    const activityScale = usingSampleDemo
      ? 0.85
      : Math.max(0.18, Math.min(1.15, (profile.xp + 250) / 2200));

    const presets: Record<
      TimeRange,
      { label: string; delta: number; bars: { label: string; pct: number; xp: number }[] }
    > = {
      '7D': {
        label: t({ en: 'vs. last 7 days', ar: 'مقارنة بآخر 7 أيام', fr: 'sur 7 jours', es: 'últimos 7 días', de: 'letzte 7 Tage', tr: 'son 7 gün' }),
        delta: isFreshEmpty && !usingSampleDemo ? 0 : Math.round(18 * activityScale),
        bars: [
          { label: translateDay('Mon', preferredLanguage), pct: 24, xp: Math.round(60 * activityScale) },
          { label: translateDay('Tue', preferredLanguage), pct: 34, xp: Math.round(85 * activityScale) },
          { label: translateDay('Wed', preferredLanguage), pct: 46, xp: Math.round(120 * activityScale) },
          { label: translateDay('Thu', preferredLanguage), pct: 54, xp: Math.round(145 * activityScale) },
          { label: translateDay('Fri', preferredLanguage), pct: 70, xp: Math.round(190 * activityScale) },
          { label: translateDay('Sat', preferredLanguage), pct: 86, xp: Math.round(240 * activityScale) },
        ],
      },
      '30D': {
        label: t({ en: 'vs. last 30 days', ar: 'مقارنة بآخر 30 يوماً', fr: 'sur 30 jours', es: 'últimos 30 días', de: 'letzte 30 Tage', tr: 'son 30 gün' }),
        delta: isFreshEmpty && !usingSampleDemo ? 0 : Math.round(36 * activityScale),
        bars: [
          { label: 'W1', pct: 20, xp: Math.round(180 * activityScale) },
          { label: 'W2', pct: 34, xp: Math.round(310 * activityScale) },
          { label: 'W3', pct: 48, xp: Math.round(440 * activityScale) },
          { label: 'W4', pct: 64, xp: Math.round(590 * activityScale) },
          { label: 'W5', pct: 78, xp: Math.round(720 * activityScale) },
          { label: t({ en: 'Now', ar: 'الآن', fr: 'Act.', es: 'Hoy', de: 'Jetzt', tr: 'Şimdi' }), pct: 92, xp: Math.round(860 * activityScale) },
        ],
      },
      '90D': {
        label: t({ en: 'vs. last 90 days', ar: 'مقارنة بآخر 90 يوماً', fr: 'sur 90 jours', es: 'últimos 90 días', de: 'letzte 90 Tage', tr: 'son 90 gün' }),
        delta: isFreshEmpty && !usingSampleDemo ? 0 : Math.round(62 * activityScale),
        bars: [
          { label: 'M1', pct: 18, xp: Math.round(410 * activityScale) },
          { label: 'M1+', pct: 32, xp: Math.round(680 * activityScale) },
          { label: 'M2', pct: 46, xp: Math.round(920 * activityScale) },
          { label: 'M2+', pct: 62, xp: Math.round(1240 * activityScale) },
          { label: 'M3', pct: 76, xp: Math.round(1560 * activityScale) },
          { label: t({ en: 'Now', ar: 'الآن', fr: 'Act.', es: 'Hoy', de: 'Jetzt', tr: 'Şimdi' }), pct: 94, xp: Math.round(1920 * activityScale) },
        ],
      },
      All: {
        label: t({ en: 'all-time progression', ar: 'التقدم الإجمالي', fr: 'progression totale', es: 'progreso total', de: 'Gesamtverlauf', tr: 'tüm zamanlar' }),
        delta: isFreshEmpty && !usingSampleDemo ? 0 : Math.round(94 * activityScale),
        bars: [
          { label: '1', pct: 14, xp: 150 },
          { label: '2', pct: 30, xp: 500 },
          { label: '3', pct: 48, xp: 1000 },
          { label: '4', pct: 66, xp: 1500 },
          { label: t({ en: 'Active', ar: 'نشط', fr: 'Actif', es: 'Activo', de: 'Aktiv', tr: 'Aktif' }), pct: 82, xp: Math.max(250, profile.xp) },
          { label: t({ en: 'Goal', ar: 'الهدف', fr: 'But', es: 'Meta', de: 'Ziel', tr: 'Hedef' }), pct: 96, xp: levelInfo.nextLevelThreshold },
        ],
      },
    };

    const current = presets[timeRange];
    if (isFreshEmpty && !usingSampleDemo) {
      return {
        ...current,
        bars: current.bars.map((b) => ({ ...b, pct: 10, xp: 0 })),
      };
    }
    return current;
  }, [isFreshEmpty, levelInfo.nextLevelThreshold, preferredLanguage, profile.xp, timeRange, usingSampleDemo]);

  // SVG Radar geometry helpers (center 180,180; radius 128)
  const cx = 180;
  const cy = 180;
  const maxR = 128;

  const getPoint = (index: number, pct: number) => {
    const angle = (-90 + index * 60) * (Math.PI / 180);
    const visualPct = Math.max(8, pct);
    const r = (visualPct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const getHexRingPoints = (ringPct: number) =>
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const angle = (-90 + i * 60) * (Math.PI / 180);
        const r = (ringPct / 100) * maxR;
        return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
      })
      .join(' ');

  const polygonPoints = axes
    .map((a, idx) => {
      const pt = getPoint(idx, a.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  // Circular mastery ring math
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - overallMastery / 100);

  return (
    <section
      aria-labelledby="skill-map-heading"
      className="relative rounded-3xl border border-[#38BDF8]/25 bg-[#080D1E] p-5 sm:p-7 lg:p-8 overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85),0_0_40px_-15px_rgba(56,189,248,0.2)]"
    >
      <SectionBackdrop section="skill-map" variant="banner" />

      {/* Top Header + Demo Badge + Timeframe Filter */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="skill-map-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance"
            >
              {ui.views['skill-map']}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-[#38BDF8]/35 bg-[#0B142C]/90 text-[#BAE6FD]">
              <Info className="w-3 h-3 text-[#B6F36A]" aria-hidden="true" />
              {usingSampleDemo
                ? t({ en: 'Sample Radar', ar: 'معاينة نموذجية', fr: 'Aperçu démo', es: 'Vista previa', de: 'Beispiel-Radar', tr: 'Örnek Görünüm' })
                : `${profile.displayName.split(' ')[0]}`}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#D1D5DB] mt-1">
            {t({
              en: 'A visual overview of your skills, progress, and growth areas.',
              ar: 'نظرة بصرية شاملة على مهاراتك وتقدمك ومجالات التطوير.',
              fr: 'Une vue visuelle de vos compétences et axes de progrès.',
              es: 'Resumen visual de tus habilidades, progreso y áreas de mejora.',
              de: 'Visuelle Übersicht deiner Kompetenzen und Wachstumsfelder.',
              tr: 'Becerilerinin, ilerlemenin ve gelişim alanlarının görsel özeti.',
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          {isFreshEmpty && (
            <button
              type="button"
              onClick={() => setPreviewSampleOnFresh((prev) => !prev)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#B6F36A]/40 bg-[#B6F36A]/10 hover:bg-[#B6F36A]/20 text-xs font-semibold text-[#B6F36A] transition-colors whitespace-nowrap shrink-0"
            >
              {previewSampleOnFresh
                ? t({ en: 'Show Actual (0%)', ar: 'إظهار الفعلي (0%)', fr: 'Afficher réel (0%)', es: 'Ver real (0%)', de: 'Echtwerte (0%)', tr: 'Gerçek (0%)' })
                : t({ en: 'Preview Sample Radar', ar: 'معاينة رادار تجريبي', fr: 'Aperçu radar démo', es: 'Previsualizar radar', de: 'Radar-Vorschau', tr: 'Örnek Radar' })}
            </button>
          )}

          <div
            role="group"
            aria-label="Growth trend timeframe"
            className="sq-tab-group"
          >
            {(['7D', '30D', '90D', 'All'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                className={`min-h-[34px] px-3 sm:px-3.5 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  timeRange === range
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {range === 'All' ? ui.common.all : range}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3-Column Bento Layout */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT COLUMN: Overall Mastery + Next Milestone + Top Strengths */}
        <div className="xl:col-span-3 flex flex-col gap-4 order-2 xl:order-1">
          {/* 1. Overall Mastery Card */}
          <div className="sq-card-cyan rounded-2xl p-5">
            <h3 className="font-display text-sm font-bold text-[#F3F4F6] mb-4">
              {t({ en: 'Overall Mastery', ar: 'الإتقان العام', fr: 'Maîtrise globale', es: 'Dominio general', de: 'Gesamtbeherrschung', tr: 'Genel Hakimiyet' })}
            </h3>
            <div className="flex items-center gap-3.5">
              <div className="relative w-20 h-20 2xl:w-24 2xl:h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="#1E2542"
                    strokeWidth="10"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="#B6F36A"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700 ease-out"
                    style={{
                      filter: 'drop-shadow(0 0 8px rgba(182, 243, 106, 0.55))',
                    }}
                  />
                </svg>
                <span className="absolute font-mono-num text-lg 2xl:text-xl font-extrabold text-[#F3F4F6] tabular-nums">
                  {overallMastery}%
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#9CA3AF] mb-1.5">
                  {t({ en: 'Skill Mastery', ar: 'إتقان المهارات', fr: 'Niveau global', es: 'Nivel global', de: 'Skill-Level', tr: 'Beceri Seviyesi' })}
                </p>
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#0C1122]/90 border border-[#8B5CF6]/35">
                  <LevelEmblem level={levelInfo.level} size="sm" className="!w-7 !h-7" />
                  <span className="font-display text-sm font-bold text-[#F3F4F6] whitespace-nowrap">
                    {ui.common.level} {levelInfo.level}
                  </span>
                </div>
                <p className="text-[11px] text-[#C4B5FD] mt-1.5">{localizedRank.label}</p>
              </div>
            </div>
          </div>

          {/* 2. Next Milestone Card */}
          <div className="sq-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <AssetIcon name="target" size="sm" glow="cyan" />
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                    {t({ en: 'Next Milestone', ar: 'المعلم القادم', fr: 'Prochain palier', es: 'Próximo hito', de: 'Nächster Meilenstein', tr: 'Sonraki Hedef' })}
                  </h3>
                  <p className="text-xs text-[#9CA3AF] truncate">
                    {t({
                      en: `Reach ${nextMasteryMilestone}% Mastery`,
                      ar: `الوصول إلى ${nextMasteryMilestone}% إتقان`,
                      fr: `Atteindre ${nextMasteryMilestone}%`,
                      es: `Alcanzar ${nextMasteryMilestone}%`,
                      de: `${nextMasteryMilestone}% erreichen`,
                      tr: `%${nextMasteryMilestone} hedefi`,
                    })}
                  </p>
                </div>
              </div>
              <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#B6F36A]/15 text-[#B6F36A] border border-[#B6F36A]/40 shrink-0">
                +{XP_PER_LEVEL} XP
              </span>
            </div>

            <XpProgressTrack
              variant="compact"
              percent={levelInfo.progressPercent}
              currentValueLabel={`${ui.common.level} ${levelInfo.level}`}
              targetValueLabel={`${levelInfo.xpIntoLevel}/${XP_PER_LEVEL} XP`}
            />
          </div>

          {/* 3. Top Strengths Card */}
          <div className="sq-card-gold rounded-2xl p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <AssetIcon name="trophy-laurel" size="sm" glow="gold" />
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {t({ en: 'Top Strengths', ar: 'أبرز نقاط القوة', fr: 'Points forts', es: 'Fortalezas', de: 'Top-Stärken', tr: 'Güçlü Yönler' })}
                </h3>
              </div>

              <div className="space-y-3">
                {topStrengths.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedAxisId(item.id)}
                    className={`w-full text-start rounded-xl p-2.5 border transition-colors ${
                      selectedAxisId === item.id
                        ? 'bg-[#8B5CF6]/15 border-[#8B5CF6]/55'
                        : 'bg-[#0C1122]/75 border-white/10 hover:border-[#8B5CF6]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <AssetIcon name={item.asset} size="xs" glow="purple" />
                      <span className="text-xs font-semibold text-[#F3F4F6] truncate flex-1">
                        {item.shortLabel}
                      </span>
                      <span className="font-mono-num text-xs font-bold text-[#B6F36A] tabular-nums">
                        {item.score}%
                      </span>
                    </div>
                    <XpProgressTrack variant="compact" percent={item.score} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CENTER STAGE: Interactive Glowing Skill Radar + 6 Hex Nodes + Holographic Pedestal */}
        <div className="xl:col-span-6 flex flex-col items-center justify-between py-2 order-1 xl:order-2">
          <div className="relative w-full max-w-[540px] mx-auto">
            {/* Desktop & Tablet Orbital Stage */}
            <div className="relative h-[440px] sm:h-[490px] flex items-center justify-center">
              {/* Rising Holographic Light Cone from Pedestal */}
              <div
                className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-t from-[#8B5CF6]/30 via-[#8B5CF6]/10 to-transparent blur-2xl"
                aria-hidden="true"
              />

              {/* Central SVG Radar */}
              <svg
                viewBox="0 0 360 360"
                className="w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] overflow-visible relative z-10"
                role="img"
                aria-label="Interactive 6-axis Skill Radar Chart"
              >
                <defs>
                  <linearGradient id={`radar-fill-${uid}`} x1="60" y1="60" x2="300" y2="300" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.52" />
                    <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.58" />
                  </linearGradient>
                  <filter id={`radar-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Outer subtle orbital ring */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={maxR + 26}
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.24"
                  strokeWidth="1.2"
                />

                {/* Concentric hexagonal rings */}
                {[25, 50, 75, 100].map((ring) => (
                  <polygon
                    key={ring}
                    points={getHexRingPoints(ring)}
                    fill="none"
                    stroke={ring === 100 ? '#38BDF8' : '#8B5CF6'}
                    strokeOpacity={ring === 100 ? 0.45 : 0.24}
                    strokeWidth={ring === 100 ? 1.5 : 1}
                  />
                ))}

                {/* Radial spokes */}
                {axes.map((axis, idx) => {
                  const outer = getPoint(idx, 100);
                  const isSelected = axis.id === selectedAxisId;
                  return (
                    <line
                      key={axis.id}
                      x1={cx}
                      y1={cy}
                      x2={outer.x}
                      y2={outer.y}
                      stroke={isSelected ? '#B6F36A' : '#A78BFA'}
                      strokeOpacity={isSelected ? 0.85 : 0.35}
                      strokeWidth={isSelected ? 1.8 : 1}
                    />
                  );
                })}

                {/* Glowing data polygon */}
                <polygon
                  points={polygonPoints}
                  fill={`url(#radar-fill-${uid})`}
                  stroke="#DDD6FE"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  filter={`url(#radar-glow-${uid})`}
                  className="transition-all duration-500 ease-out"
                />

                {/* Interactive Vertex Nodes */}
                {axes.map((axis, idx) => {
                  const pt = getPoint(idx, axis.score);
                  const outer = getPoint(idx, 100);
                  const isSelected = axis.id === selectedAxisId;
                  return (
                    <g
                      key={axis.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedAxisId(axis.id)}
                    >
                      <circle cx={outer.x} cy={outer.y} r="3.5" fill="#C4B5FD" fillOpacity="0.7" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 7 : 5}
                        fill={isSelected ? '#B6F36A' : '#F3F4F6'}
                        stroke="#8B5CF6"
                        strokeWidth="2"
                        className="transition-all duration-300"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* 6 Surrounding Hexagonal Nodes (desktop/tablet orbital positions) */}
              <div className="hidden sm:block absolute inset-0 pointer-events-none">
                <div className="pointer-events-auto">
                  <HexSkillNode
                    axis={axes[0]}
                    selected={selectedAxisId === axes[0].id}
                    onSelect={() => setSelectedAxisId(axes[0].id)}
                    positionClass="absolute top-0 left-1/2 -translate-x-1/2"
                  />
                  <HexSkillNode
                    axis={axes[1]}
                    selected={selectedAxisId === axes[1].id}
                    onSelect={() => setSelectedAxisId(axes[1].id)}
                    positionClass="absolute top-[19%] right-1 md:right-3"
                    align="right"
                  />
                  <HexSkillNode
                    axis={axes[2]}
                    selected={selectedAxisId === axes[2].id}
                    onSelect={() => setSelectedAxisId(axes[2].id)}
                    positionClass="absolute bottom-[19%] right-1 md:right-3"
                    align="right"
                  />
                  <HexSkillNode
                    axis={axes[3]}
                    selected={selectedAxisId === axes[3].id}
                    onSelect={() => setSelectedAxisId(axes[3].id)}
                    positionClass="absolute bottom-2 left-1/2 -translate-x-1/2"
                  />
                  <HexSkillNode
                    axis={axes[4]}
                    selected={selectedAxisId === axes[4].id}
                    onSelect={() => setSelectedAxisId(axes[4].id)}
                    positionClass="absolute bottom-[19%] left-1 md:left-3"
                    align="left"
                  />
                  <HexSkillNode
                    axis={axes[5]}
                    selected={selectedAxisId === axes[5].id}
                    onSelect={() => setSelectedAxisId(axes[5].id)}
                    positionClass="absolute top-[19%] left-1 md:left-3"
                    align="left"
                  />
                </div>
              </div>
            </div>

            {/* Mobile 6-Node Interactive Selector Grid (< sm) */}
            <div className="grid grid-cols-3 gap-3 sm:hidden mt-1 mb-4">
              {axes.map((axis) => (
                <HexSkillNode
                  key={axis.id}
                  axis={axis}
                  selected={selectedAxisId === axis.id}
                  onSelect={() => setSelectedAxisId(axis.id)}
                  positionClass=""
                />
              ))}
            </div>

            {/* Extracted 3D Glowing SkillQuest Pedestal Base */}
            <div className="flex justify-center -mt-4" aria-hidden="true">
              <PlatformStage asset="sq-emblem-3d" size="sm" glow="purple" float={false} />
            </div>
          </div>

          {/* Interactive Selected Skill Node Detail Bar */}
          <div className="w-full mt-4 rounded-2xl border border-[#38BDF8]/30 bg-[#091023]/92 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AssetIcon name={selectedAxis.asset} size="md" glow="cyan" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#F3F4F6] truncate">
                    {selectedAxis.label}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#B6F36A]">
                    {selectedAxis.score}%
                  </span>
                </div>
                <p className="text-[11px] text-[#9CA3AF]">
                  {selectedAxis.questsCompleted > 0
                    ? t({
                        en: `${selectedAxis.questsCompleted} quest(s) shipped in this domain`,
                        ar: `تم إنجاز ${selectedAxis.questsCompleted} مهمة في هذا المجال`,
                        fr: `${selectedAxis.questsCompleted} quête(s) complétée(s)`,
                        es: `${selectedAxis.questsCompleted} misión(es) completadas`,
                        de: `${selectedAxis.questsCompleted} Quest(s) abgeschlossen`,
                        tr: `${selectedAxis.questsCompleted} görev tamamlandı`,
                      })
                    : t({
                        en: 'Complete a practical quest to raise this radar axis',
                        ar: 'أكمل مهمة عملية لرفع مؤشر هذا المحور',
                        fr: 'Complétez une quête pour augmenter cet axe',
                        es: 'Completa una misión para subir este eje',
                        de: 'Schließe eine Quest ab, um diesen Wert zu steigern',
                        tr: 'Bu ekseni yükseltmek için bir görev tamamla',
                      })}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('quest-detail', { questId: selectedAxis.recommendedQuestId })}
              className="sq-btn-primary text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>
                {t({
                  en: 'Train Skill',
                  ar: 'تدرّب على المهارة',
                  fr: 'Pratiquer',
                  es: 'Entrenar',
                  de: 'Trainieren',
                  tr: 'Çalış',
                })}
              </span>
              <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Growth Trend + Skill Focus + Mastery Levels */}
        <div className="xl:col-span-3 flex flex-col gap-4 order-3">
          {/* 6. Growth Trend Card */}
          <div className="sq-card-cyan rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {t({ en: 'Growth Trend', ar: 'مؤشر النمو', fr: 'Tendance', es: 'Tendencia', de: 'Wachstumstrend', tr: 'Büyüme Trendi' })}
                </h3>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5">{trendData.label}</p>
              </div>
              <span className="font-mono-num text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#B6F36A] text-[#0B0F1E] shadow-[0_0_14px_rgba(182,243,106,0.45)] inline-flex items-center gap-1">
                <TrendingUp className="w-3 h-3" aria-hidden="true" />+{trendData.delta}%
              </span>
            </div>

            {/* Interactive Bar Chart + Rising Lime Trend Arrow */}
            <div className="relative h-28 pt-5 px-1 flex items-end justify-between gap-2">
              <svg
                viewBox="0 0 220 75"
                fill="none"
                className="pointer-events-none absolute inset-x-2 top-2 w-[calc(100%-16px)] h-20 z-10"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M8 66 Q 115 52 198 10"
                  stroke="#B6F36A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 6px rgba(182,243,106,0.65))' }}
                />
                <path
                  d="M190 9 L201 8 L198 19"
                  stroke="#B6F36A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {trendData.bars.map((bar, idx) => {
                const isHovered = hoveredBarIdx === idx;
                return (
                  <button
                    key={bar.label}
                    type="button"
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    onClick={() => setHoveredBarIdx(isHovered ? null : idx)}
                    className="relative flex-1 h-full flex flex-col items-center justify-end group focus:outline-none"
                    aria-label={`${bar.label}: ${bar.xp} XP`}
                  >
                    {isHovered && (
                      <span className="absolute -top-2 font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0B0F1E] border border-[#B6F36A]/50 text-[#B6F36A] whitespace-nowrap z-20">
                        {bar.xp} XP
                      </span>
                    )}
                    <div
                      className="w-full rounded-t-md transition-all duration-500 ease-out"
                      style={{
                        height: `${bar.pct}%`,
                        background: isHovered
                          ? 'linear-gradient(180deg, #B6F36A 0%, #8B5CF6 100%)'
                          : 'linear-gradient(180deg, #C4B5FD 0%, #7C3AED 55%, #3B1D74 100%)',
                        boxShadow: isHovered
                          ? '0 0 14px rgba(182, 243, 106, 0.5)'
                          : '0 0 10px rgba(139, 92, 246, 0.25)',
                      }}
                    />
                    <span className="text-[10px] font-mono-num text-[#9CA3AF] mt-1.5">
                      {bar.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7. Skill Focus Card */}
          <div className="sq-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <AssetIcon name="target-growth" size="sm" glow="lime" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {t({ en: 'Skill Focus', ar: 'أولوية التطوير', fr: 'Priorités', es: 'Enfoque', de: 'Lernfokus', tr: 'Odak Beceriler' })}
                </h3>
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({ en: 'Recommended to grow faster.', ar: 'مقترحة للنمو بشكل أسرع.', fr: 'Recommandé pour progresser vite.', es: 'Recomendado para crecer rápido.', de: 'Empfohlen für schnelleres Wachstum.', tr: 'Hızlı gelişim için önerilir.' })}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {skillFocusList.map((focus) => (
                <button
                  key={focus.id}
                  type="button"
                  onClick={() =>
                    focus.categoryId === 'problem-solving'
                      ? navigate('quest-detail', { questId: focus.recommendedQuestId })
                      : navigate('explore', { categoryFilter: focus.categoryId })
                  }
                  className="w-full text-start rounded-xl border border-white/10 bg-[#091023]/85 hover:border-[#38BDF8]/55 p-3 flex items-center justify-between gap-2.5 transition-colors group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AssetIcon name={focus.asset} size="sm" glow="cyan" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F3F4F6] group-hover:text-[#B6F36A] truncate transition-colors">
                        {focus.shortLabel}
                      </p>
                      <p className="font-mono-num text-[11px] text-[#B6F36A]">
                        +{focus.potentialGain}%{' '}
                        {t({ en: 'potential', ar: 'نمو متوقع', fr: 'potentiel', es: 'potencial', de: 'Potenzial', tr: 'potansiyel' })}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-[#9CA3AF] group-hover:text-[#F3F4F6] shrink-0 ${isAr ? 'rotate-180' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          {/* 8. Mastery Levels Card */}
          <div className="sq-card-gold rounded-2xl p-5 flex-1">
            <div className="flex items-center gap-2.5 mb-3.5">
              <AssetIcon name="project-layers" size="sm" glow="gold" />
              <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                {t({ en: 'Mastery Levels', ar: 'مستويات الإتقان', fr: 'Niveaux de maîtrise', es: 'Niveles de dominio', de: 'Meisterschaftsstufen', tr: 'Hakimiyet Seviyeleri' })}
              </h3>
            </div>

            <div className="space-y-2">
              {MASTERY_TIERS.map((tier) => {
                const isActive =
                  overallMastery >= tier.min && overallMastery <= tier.max;
                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 transition-all ${
                      isActive
                        ? 'border-[#B6F36A]/55 bg-[#8B5CF6]/15 shadow-[0_0_16px_-6px_rgba(182,243,106,0.45)]'
                        : 'border-white/10 bg-[#0C1122]/70 opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <AssetIcon name={tier.asset} size="sm" glow={tier.glow} />
                      <div>
                        <p className="text-xs font-bold text-[#F3F4F6]">{t(tier.labels)}</p>
                        {isActive && (
                          <p className="text-[10px] font-semibold text-[#B6F36A] flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                            {t({ en: 'Current Tier', ar: 'المستوى الحالي', fr: 'Niveau actuel', es: 'Nivel actual', de: 'Aktuelle Stufe', tr: 'Mevcut Seviye' })}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#D1D5DB] tabular-nums">
                      {tier.range}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
