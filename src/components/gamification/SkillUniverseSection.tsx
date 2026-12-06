import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronRight,
  Code2,
  Compass,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import {
  getLocalizedLearningPath,
  getLocalizedQuest,
  LEARNING_PATHS,
  QUESTS,
  SKILL_CATEGORIES,
} from '../../data/catalog';
import { getLocalizedCategories } from '../../data/taxonomy';
import { translateDifficulty } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { SkillCategoryId } from '../../types/skillquest';
import {
  AssetIcon,
  getCategorySectorPedestalPath,
  getQuestPedestalSpritePath,
  KitCategoryBadge,
  KitDifficultyBadge,
  KitStatChip,
} from '../ui/AssetKitPrimitives';

interface PlanetStyle {
  coreLight: string;
  coreMid: string;
  coreDeep: string;
  ringColor: string;
  glowColor: string;
  accentText: string;
  xPct: number;
  yPct: number;
  ringTilt: number;
}

const FEATURED_UNIVERSE_IDS = [
  'artificial-intelligence',
  'digital-marketing',
  'languages-communication',
  'entrepreneurship-pm',
  'programming-software',
] as const satisfies readonly SkillCategoryId[];

type FeaturedUniverseId = (typeof FEATURED_UNIVERSE_IDS)[number];

const PLANET_THEMES: Record<FeaturedUniverseId, PlanetStyle> = {
  'artificial-intelligence': {
    coreLight: '#DDD6FE',
    coreMid: '#8B5CF6',
    coreDeep: '#2E1065',
    ringColor: '#C4B5FD',
    glowColor: 'rgba(139, 92, 246, 0.7)',
    accentText: 'text-[#DDD6FE]',
    xPct: 50,
    yPct: 16,
    ringTilt: -18,
  },
  'digital-marketing': {
    coreLight: '#BAE6FD',
    coreMid: '#38BDF8',
    coreDeep: '#1E3A8A',
    ringColor: '#7DD3FC',
    glowColor: 'rgba(56, 189, 248, 0.65)',
    accentText: 'text-[#BAE6FD]',
    xPct: 83,
    yPct: 39,
    ringTilt: 22,
  },
  'languages-communication': {
    coreLight: '#ECFCCB',
    coreMid: '#B6F36A',
    coreDeep: '#14532D',
    ringColor: '#B6F36A',
    glowColor: 'rgba(182, 243, 106, 0.6)',
    accentText: 'text-[#B6F36A]',
    xPct: 72,
    yPct: 77,
    ringTilt: -14,
  },
  'entrepreneurship-pm': {
    coreLight: '#FEF08A',
    coreMid: '#F59E0B',
    coreDeep: '#451A03',
    ringColor: '#FDE68A',
    glowColor: 'rgba(245, 158, 11, 0.65)',
    accentText: 'text-[#FDE68A]',
    xPct: 28,
    yPct: 77,
    ringTilt: 16,
  },
  'programming-software': {
    coreLight: '#F5D0FE',
    coreMid: '#A855F7',
    coreDeep: '#311B5C',
    ringColor: '#E879F9',
    glowColor: 'rgba(168, 85, 247, 0.68)',
    accentText: 'text-[#F5D0FE]',
    xPct: 18,
    yPct: 39,
    ringTilt: -24,
  },
};

function getPlanetTheme(categoryId: SkillCategoryId): PlanetStyle {
  return (
    PLANET_THEMES[categoryId as FeaturedUniverseId] ?? PLANET_THEMES['artificial-intelligence']
  );
}

const MOBILE_ORBIT_SPRITES: Record<FeaturedUniverseId, string> = {
  'artificial-intelligence': '/assets/skill-categories/orbit-ai-chip.png',
  'digital-marketing': '/assets/skill-categories/orbit-marketing-megaphone.png',
  'languages-communication': '/assets/skill-categories/orbit-languages-bubbles.png',
  'entrepreneurship-pm': '/assets/skill-categories/orbit-business-briefcase.png',
  'programming-software': '/assets/skill-categories/orbit-code-diamond.png',
};

function getMobileOrbitSprite(categoryId: SkillCategoryId): string {
  return (
    MOBILE_ORBIT_SPRITES[categoryId as FeaturedUniverseId] ??
    '/assets/skill-categories/orbit-ai-chip.png'
  );
}

const MOBILE_NODE_DOT_CLASSES: Record<FeaturedUniverseId, string> = {
  'artificial-intelligence':
    'bg-[#A855F7] shadow-[0_0_12px_rgba(168,85,247,0.9)]',
  'digital-marketing':
    'bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.85)]',
  'languages-communication':
    'bg-[#B6F36A] shadow-[0_0_12px_rgba(182,243,106,0.85)]',
  'entrepreneurship-pm':
    'bg-[#FBBF24] shadow-[0_0_12px_rgba(251,191,36,0.85)]',
  'programming-software':
    'bg-[#C084FC] shadow-[0_0_12px_rgba(192,132,252,0.88)]',
};

function renderSkillPillIcon(skillName: string) {
  const lower = skillName.toLowerCase();
  if (lower.includes('data') || lower.includes('schema') || lower.includes('modeling')) {
    return <Database className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />;
  }
  if (lower.includes('kpi') || lower.includes('analytics') || lower.includes('economics') || lower.includes('pricing')) {
    return <BarChart3 className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />;
  }
  if (lower.includes('prompt') || lower.includes('ai') || lower.includes('automation')) {
    return <Cpu className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />;
  }
  if (lower.includes('code') || lower.includes('spec') || lower.includes('systems')) {
    return <Code2 className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" aria-hidden="true" />;
  }
  if (lower.includes('copy') || lower.includes('memo') || lower.includes('story') || lower.includes('stakeholder')) {
    return <MessageSquare className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0" aria-hidden="true" />;
  }
  if (lower.includes('campaign') || lower.includes('discovery') || lower.includes('growth')) {
    return <TrendingUp className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />;
  }
  return <Layers className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />;
}

const STAR_PARTICLES = [
  { top: '8%', left: '12%', size: 2, delay: '0s' },
  { top: '14%', left: '78%', size: 2.5, delay: '0.7s' },
  { top: '23%', left: '34%', size: 1.5, delay: '1.4s' },
  { top: '28%', left: '91%', size: 2, delay: '0.3s' },
  { top: '44%', left: '6%', size: 2.5, delay: '1.9s' },
  { top: '52%', left: '66%', size: 1.5, delay: '0.9s' },
  { top: '68%', left: '11%', size: 2, delay: '2.2s' },
  { top: '74%', left: '89%', size: 2, delay: '1.1s' },
  { top: '88%', left: '48%', size: 2.5, delay: '0.5s' },
  { top: '91%', left: '19%', size: 1.5, delay: '1.6s' },
  { top: '19%', left: '62%', size: 1.5, delay: '2.5s' },
  { top: '61%', left: '38%', size: 2, delay: '0.8s' },
];

interface PlanetOrbProps {
  categoryId: SkillCategoryId;
  active: boolean;
  size?: 'sm' | 'md' | 'lg';
}

function PlanetOrb({ categoryId, active, size = 'md' }: PlanetOrbProps) {
  const theme = getPlanetTheme(categoryId);
  const spriteSrc = getMobileOrbitSprite(categoryId);

  const dims =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
      ? 'w-22 h-22'
      : 'w-16 h-16 lg:w-[74px] lg:h-[74px]';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 ${dims} ${
        active ? 'scale-110' : 'group-hover:scale-105'
      }`}
    >
      {/* Atmospheric outer aura matching category color */}
      <div
        className={`pointer-events-none absolute -inset-3 rounded-full blur-xl transition-opacity duration-300 ${
          active ? 'opacity-85' : 'opacity-40 group-hover:opacity-70'
        }`}
        style={{ background: theme.glowColor }}
        aria-hidden="true"
      />

      {/* Tilted holographic orbital ring */}
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)]"
        style={{ transform: `rotate(${theme.ringTilt}deg)` }}
        aria-hidden="true"
      >
        <ellipse
          cx="60"
          cy="60"
          rx="54"
          ry="19"
          fill="none"
          stroke={theme.ringColor}
          strokeOpacity={active ? 0.94 : 0.5}
          strokeWidth={active ? 2.2 : 1.4}
          strokeDasharray={categoryId === 'programming-software' ? '6 4' : undefined}
        />
        {active && <circle cx="112" cy="57" r="3.6" fill="#B6F36A" />}
      </svg>

      {/* Crisp 3D Orbital Category Asset */}
      <img
        src={spriteSrc}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable={false}
        className="relative z-10 w-[90%] h-[90%] object-contain select-none drop-shadow-[0_10px_22px_rgba(139,92,246,0.55)]"
      />
    </div>
  );
}

export function SkillUniverseSection() {
  const { navigate, preferredLanguage } = useSkillQuest();
  const isAr = preferredLanguage === 'ar';
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }): T =>
    translateTriOrMulti(preferredLanguage, map);

  const localizedCategories = useMemo(
    () => getLocalizedCategories(preferredLanguage),
    [preferredLanguage]
  );

  const universeCategories = useMemo(
    () =>
      FEATURED_UNIVERSE_IDS.map((id) => localizedCategories.find((c) => c.id === id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      ),
    [localizedCategories]
  );
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<SkillCategoryId>('languages-communication');

  const selectedCategory = useMemo(
    () =>
      universeCategories.find((c) => c.id === selectedCategoryId) ??
      universeCategories[0] ??
      localizedCategories[0],
    [selectedCategoryId, universeCategories, localizedCategories]
  );

  const selectedTheme = getPlanetTheme(selectedCategory.id);
  const categoryPaths = useMemo(
    () =>
      LEARNING_PATHS.filter((p) => p.categoryId === selectedCategory.id).map((p) =>
        getLocalizedLearningPath(p, preferredLanguage)
      ),
    [preferredLanguage, selectedCategory.id]
  );
  const categoryQuests = useMemo(
    () =>
      QUESTS.filter((q) => q.categoryId === selectedCategory.id).map((q) =>
        getLocalizedQuest(q, preferredLanguage)
      ),
    [preferredLanguage, selectedCategory.id]
  );
  const categorySkills = useMemo(
    () => Array.from(new Set(categoryPaths.flatMap((p) => p.skillsFocused))),
    [categoryPaths]
  );

  return (
    <section
      aria-labelledby="skill-universe-heading"
      className="relative overflow-hidden border-t border-[#8B5CF6]/20 bg-[#070B19] py-14 md:py-20"
    >
      {/* Cosmic Nebula & Twinkling Particles Backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/assets/backgrounds/section-cosmic-flare.webp"
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover opacity-[0.14] mix-blend-screen"
        />
        <img
          src="/assets/decorative/deco-mountain-ridge.png"
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-x-0 bottom-0 w-full max-h-48 object-cover object-bottom opacity-30 mix-blend-screen"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 62% 56% at 34% 55%, rgba(139, 92, 246, 0.2), transparent 70%), radial-gradient(ellipse 46% 45% at 78% 34%, rgba(56, 189, 248, 0.1), transparent 68%), radial-gradient(ellipse 50% 44% at 62% 88%, rgba(182, 243, 106, 0.07), transparent 70%)',
          }}
        />
        {STAR_PARTICLES.map((star, idx) => (
          <span
            key={idx}
            className="sq-twinkle absolute rounded-full bg-[#E9D5FF]"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              boxShadow: '0 0 8px rgba(196, 181, 253, 0.85)',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6F36A] mb-2 inline-flex items-center gap-2">
              <AssetIcon name="globe-orbit" size="xs" glow="lime" />
              <span>
                {t({
                  en: 'Interactive Skill Constellation',
                  ar: 'خريطة المسارات التفاعلية',
                  fr: 'Constellation interactive',
                  es: 'Constelación de habilidades',
                  de: 'Interaktive Kompetenz-Konstellation',
                  tr: 'Etkileşimli Beceri Takımyıldızı',
                })}
              </span>
            </p>
            <h2
              id="skill-universe-heading"
              className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight uppercase text-[#F3F4F6] text-balance"
            >
              {t({
                en: 'EXPLORE YOUR ',
                ar: 'استكشف ',
                fr: 'EXPLOREZ VOTRE ',
                es: 'EXPLORA TU ',
                de: 'ENTDECKE DEIN ',
                tr: 'KEŞFET: ',
              })}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C4B5FD] via-[#8B5CF6] to-[#B6F36A]">
                {t({
                  en: 'SKILL UNIVERSE',
                  ar: 'عالم المهارات',
                  fr: 'UNIVERS DE COMPÉTENCES',
                  es: 'UNIVERSO DE HABILIDADES',
                  de: 'SKILLS-UNIVERSUM',
                  tr: 'BECERİ EVRENİNİ',
                })}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#D1D5DB] mt-2">
              {t({
                en: 'Discover the focused curricula that move your career forward.',
                ar: 'اكتشف المناهج التعليمية المركزة التي تطور مستقبلك المهني.',
                fr: 'Découvrez les programmes ciblés qui accélèrent votre carrière.',
                es: 'Descubre los planes de estudio que impulsan tu carrera.',
                de: 'Entdecke die fokussierten Lehrpläne für deinen Aufstieg.',
                tr: 'Kariyerini ileri taşıyan odaklı müfredatları keşfet.',
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('explore')}
            className="sq-glass-btn min-h-[44px] px-5 py-2 rounded-full text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-[#C4B5FD]" strokeWidth={1.85} aria-hidden="true" />
            <span>
              {t({
                en: `Explore All ${SKILL_CATEGORIES.length} Curricula`,
                ar: `استكشف المناهج (${SKILL_CATEGORIES.length})`,
                fr: `Explorer les ${SKILL_CATEGORIES.length} programmes`,
                es: `Explorar ${SKILL_CATEGORIES.length} planes`,
                de: `Alle ${SKILL_CATEGORIES.length} Lehrpläne`,
                tr: `${SKILL_CATEGORIES.length} Müfredatı Keşfet`,
              })}
            </span>
          </button>
        </div>

        {/* DESKTOP & TABLET: Constellation Stage + Holographic Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT 7 COLS (Desktop Constellation matching Mobile 3D Orbital Explorer) */}
          <div className="hidden md:block lg:col-span-7">
            <div className="relative w-full h-[580px] lg:h-[620px] rounded-3xl border border-[#8B5CF6]/30 bg-gradient-to-b from-[#0E132B]/90 via-[#080C1F]/95 to-[#060917]/95 backdrop-blur-md overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
              {/* Subtle Purple Mountain Horizon matching mobile */}
              <img
                src="/assets/decorative/mountain-silhouette-purple.png"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                draggable={false}
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-36 object-cover object-bottom opacity-45 select-none"
              />

              {/* Centered Aspect-Matched Orbital Stage so SVG circles remain true circles */}
              <div className="relative w-full h-full max-w-[688px] mx-auto">
                {/* Central & Outer Orbital SVG Paths */}
                <svg
                  viewBox="0 0 600 540"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="universe-core-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.38" />
                      <stop offset="60%" stopColor="#4C1D95" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#070B19" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <circle cx="300" cy="270" r="245" fill="url(#universe-core-glow)" />

                  <circle
                    cx="300"
                    cy="270"
                    r="204"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeOpacity="0.22"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="300"
                    cy="270"
                    r="164"
                    fill="none"
                    stroke="#C4B5FD"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                    className="sq-orbit-spin"
                  />
                  <circle
                    cx="300"
                    cy="270"
                    r="94"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                    className="sq-orbit-spin-reverse"
                  />

                  <polygon
                    points={universeCategories
                      .map((cat) => {
                        const t = getPlanetTheme(cat.id);
                        return `${t.xPct * 6},${t.yPct * 5.4}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#8B5CF6"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />

                  {universeCategories.map((cat) => {
                    const t = getPlanetTheme(cat.id);
                    const px = t.xPct * 6;
                    const py = t.yPct * 5.4;
                    const isActive = cat.id === selectedCategory.id;
                    const ctrlX = (300 + px) / 2 + (py - 270) * 0.14;
                    const ctrlY = (270 + py) / 2 - (px - 300) * 0.14;
                    const d = `M 300 270 Q ${ctrlX} ${ctrlY} ${px} ${py}`;

                    return (
                      <g key={cat.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke={isActive ? t.ringColor : '#8B5CF6'}
                          strokeOpacity={isActive ? 0.88 : 0.28}
                          strokeWidth={isActive ? 2.6 : 1.2}
                          strokeDasharray={isActive ? undefined : '4 5'}
                        />
                        {isActive && (
                          <circle
                            cx={px}
                            cy={py}
                            r="44"
                            fill="none"
                            stroke={t.ringColor}
                            strokeOpacity="0.42"
                            strokeWidth="1.5"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Center 3D SkillQuest Crystal Core matching Mobile */}
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none"
                  aria-hidden="true"
                >
                  <div className="relative w-32 h-24 lg:w-36 lg:h-28 flex items-center justify-center">
                    <div className="absolute inset-2 rounded-full bg-[#8B5CF6]/35 blur-2xl" />
                    <img
                      src="/assets/icons/orbit-core-crystal.png"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="relative z-10 w-full h-full object-contain mix-blend-lighten drop-shadow-[0_12px_28px_rgba(139,92,246,0.7)] sq-float-slow"
                    />
                  </div>
                  <span className="mt-1 px-2.5 py-0.5 rounded-full border border-[#8B5CF6]/40 bg-[#0D1228]/90 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#DDD6FE] whitespace-nowrap">
                    {t({
                      en: 'SkillQuest Core',
                      ar: 'نواة SkillQuest',
                      fr: 'Noyau SkillQuest',
                      es: 'Núcleo SkillQuest',
                      de: 'SkillQuest Kern',
                      tr: 'SkillQuest Çekirdeği',
                    })}
                  </span>
                </div>

                {/* 5 Interactive Glowing Orbital Nodes with Glass Info Badges */}
                {universeCategories.map((category, idx) => {
                  const theme = getPlanetTheme(category.id);
                  const isSelected = category.id === selectedCategory.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(category.id)}
                      aria-pressed={isSelected}
                      style={{
                        left: `${theme.xPct}%`,
                        top: `${theme.yPct}%`,
                      }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B6F36A] rounded-2xl p-1"
                    >
                      <div className={isSelected ? 'sq-float-slow' : ''}>
                        <PlanetOrb categoryId={category.id} active={isSelected} size="md" />
                      </div>
                      <div
                        className={`mt-2 rounded-xl px-2.5 py-1.5 border backdrop-blur-md text-center max-w-[164px] transition-all ${
                          isSelected
                            ? 'bg-[#151B3A]/95 border-[#A855F7]/85 shadow-[0_0_20px_-4px_rgba(139,92,246,0.65)]'
                            : 'bg-[#0B1024]/85 border-white/15 group-hover:border-[#8B5CF6]/55'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono-num">
                          <span className="text-[#9CA3AF]">
                            {t({
                              en: `Orbit 0${idx + 1}`,
                              ar: `المسار 0${idx + 1}`,
                              fr: `Orbite 0${idx + 1}`,
                              es: `Órbita 0${idx + 1}`,
                              de: `Orbit 0${idx + 1}`,
                              tr: `Yörünge 0${idx + 1}`,
                            })}
                          </span>
                          <span aria-hidden="true" className="text-white/25">
                            ·
                          </span>
                          <span className={`font-semibold tabular-nums ${theme.accentText}`}>
                            {category.skillCount}s · {category.questCount}q
                          </span>
                        </div>
                        <p
                          className={`font-display text-[11px] lg:text-xs font-bold leading-tight mt-0.5 transition-colors ${
                            isSelected ? 'text-[#F3F4F6]' : 'text-[#D1D5DB] group-hover:text-white'
                          }`}
                        >
                          {category.name}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* MOBILE: Spacious Orbital Category Explorer */}
          <div className="md:hidden space-y-4">
            {/* Core Crystal Header + Mountain Horizon + Tap Prompt */}
            <div className="relative flex flex-col items-center text-center pt-1 pb-2 overflow-hidden">
              <img
                src="/assets/decorative/mountain-silhouette-purple.png"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                draggable={false}
                className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 w-64 h-16 object-contain opacity-65 select-none"
              />
              <div className="relative z-10 w-20 h-16 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full bg-[#8B5CF6]/40 blur-xl"
                />
                <img
                  src="/assets/icons/orbit-core-crystal.png"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="relative z-10 w-full h-full object-contain drop-shadow-[0_6px_18px_rgba(139,92,246,0.65)]"
                />
              </div>
              <div className="relative z-10 mt-1.5 w-full flex items-center justify-center gap-3 px-2">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 max-w-[64px] bg-gradient-to-r from-transparent to-[#8B5CF6]/60"
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DDD6FE] whitespace-nowrap">
                  {t({
                    en: 'Tap a Planet to Explore',
                    ar: 'اضغط على أي مسار للاستكشاف',
                    fr: 'Touchez une orbite à explorer',
                    es: 'Toca un planeta para explorar',
                    de: 'Tippe auf ein Feld zum Entdecken',
                    tr: 'Keşfetmek için dokunun',
                  })}
                </p>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 max-w-[64px] bg-gradient-to-l from-transparent to-[#8B5CF6]/60"
                />
              </div>
            </div>

            {/* Vertical Orbital Spine + Spacious Glass Category Cards */}
            <div className="relative ps-6">
              <div
                className="pointer-events-none absolute start-[7px] top-10 bottom-10 w-[1.5px] bg-gradient-to-b from-[#A855F7] via-[#38BDF8]/70 via-[#B6F36A]/75 to-[#C084FC]/80"
                aria-hidden="true"
              />
              <div className="space-y-3">
                {universeCategories.map((category, idx) => {
                  const theme = getPlanetTheme(category.id);
                  const isSelected = category.id === selectedCategory.id;
                  const spriteSrc = getMobileOrbitSprite(category.id);
                  const dotClass =
                    MOBILE_NODE_DOT_CLASSES[category.id as FeaturedUniverseId] ??
                    MOBILE_NODE_DOT_CLASSES['artificial-intelligence'];

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(category.id)}
                      aria-pressed={isSelected}
                      className={`group relative w-full min-h-[84px] rounded-2xl p-3.5 flex items-center gap-3 text-start transition-all border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6F36A] ${
                        isSelected
                          ? 'sq-kit-card border-[#A855F7]/85 shadow-[0_0_24px_-6px_rgba(139,92,246,0.58)]'
                          : 'bg-[#0C1124]/85 border-white/10 hover:border-[#8B5CF6]/50'
                      }`}
                    >
                      {/* Orbital Spine Node Dot */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -start-[22px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#070B19] transition-transform ${dotClass} ${
                          isSelected ? 'scale-125 ring-2 ring-white/40' : 'opacity-85'
                        }`}
                      />

                      {/* Category 3D Icon + Colored Orbital Ring */}
                      <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 rounded-full blur-md transition-opacity ${
                            isSelected ? 'opacity-75' : 'opacity-40 group-hover:opacity-65'
                          }`}
                          style={{ background: theme.glowColor }}
                        />
                        <svg
                          viewBox="0 0 100 100"
                          className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)]"
                          style={{ transform: `rotate(${theme.ringTilt}deg)` }}
                          aria-hidden="true"
                        >
                          <ellipse
                            cx="50"
                            cy="50"
                            rx="46"
                            ry="17"
                            fill="none"
                            stroke={theme.ringColor}
                            strokeOpacity={isSelected ? 0.92 : 0.55}
                            strokeWidth={isSelected ? 2 : 1.5}
                          />
                        </svg>
                        <img
                          src={spriteSrc}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className={`relative z-10 w-12 h-12 object-contain select-none transition-transform duration-200 ${
                            isSelected ? 'scale-105' : 'group-hover:scale-105'
                          }`}
                        />
                      </div>

                      {/* Category Content */}
                      <div className="min-w-0 flex-1 text-start">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num text-[11px] font-medium text-[#9CA3AF]">
                            {t({
                              en: `Orbit 0${idx + 1}`,
                              ar: `المسار 0${idx + 1}`,
                              fr: `Orbite 0${idx + 1}`,
                              es: `Órbita 0${idx + 1}`,
                              de: `Orbit 0${idx + 1}`,
                              tr: `Yörünge 0${idx + 1}`,
                            })}
                          </span>
                          <span
                            className={`font-mono-num text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-white/10 bg-[#070B19]/80 whitespace-nowrap shrink-0 ${theme.accentText}`}
                          >
                            {category.skillCount} · {category.questCount}
                          </span>
                        </div>
                        <p className="font-display text-[15px] font-bold text-[#F3F4F6] leading-snug mt-1">
                          {category.name}
                        </p>
                        <p className="text-xs text-[#9CA3AF] leading-relaxed mt-0.5 line-clamp-2">
                          {category.outcomeSummary}
                        </p>
                      </div>

                      {/* Clickable Arrow Indicator */}
                      <span
                        aria-hidden="true"
                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'border-[#C4B5FD]/75 bg-[#8B5CF6]/25 text-white shadow-[0_0_12px_rgba(139,92,246,0.45)]'
                            : 'border-white/15 bg-[#121730]/85 text-[#9CA3AF] group-hover:border-[#8B5CF6]/60 group-hover:text-white'
                        }`}
                      >
                        <ChevronRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS (Desktop) / Below Spine (Mobile): Holographic Category Detail Section */}
          <div className="lg:col-span-5">
            <div
              key={selectedCategory.id}
              className="sq-kit-card rounded-3xl p-5 sm:p-6 lg:p-7 relative overflow-hidden transition-all duration-300"
            >
              <div
                className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full blur-3xl opacity-35 transition-colors duration-300"
                style={{ background: selectedTheme.glowColor }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-5">
                {/* Category Identity Header with 3D Pedestal Showcase */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative w-28 h-24 sm:w-32 sm:h-28 flex items-center justify-center shrink-0 mx-auto sm:mx-0">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 rounded-full blur-2xl opacity-55"
                      style={{ background: selectedTheme.glowColor }}
                    />
                    <img
                      src={getCategorySectorPedestalPath(selectedCategory.id)}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="relative z-10 w-full h-full object-contain drop-shadow-[0_12px_26px_rgba(139,92,246,0.58)]"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <KitCategoryBadge categoryId={selectedCategory.id} />
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#B6F36A]/35 bg-[#0F1B24]/90 ${selectedTheme.accentText}`}
                      >
                        <Zap className="w-3 h-3 text-[#B6F36A]" aria-hidden="true" />
                        <span>
                          {t({
                            en: 'Active Sector',
                            ar: 'منهج نشط',
                            fr: 'Secteur actif',
                            es: 'Sector activo',
                            de: 'Aktiver Sektor',
                            tr: 'Aktif Alan',
                          })}
                        </span>
                      </span>
                    </div>
                    <h3 className="font-display text-xl sm:text-[22px] font-extrabold text-[#F3F4F6] leading-tight">
                      {selectedCategory.name}
                    </h3>
                    <p className="font-mono-num text-xs text-[#9CA3AF] mt-1 tabular-nums">
                      {t({
                        en: `${selectedCategory.skillCount} Skills · ${selectedCategory.questCount} Practical Quests`,
                        ar: `${selectedCategory.skillCount} مهارات · ${selectedCategory.questCount} مهام عملية`,
                        fr: `${selectedCategory.skillCount} compétences · ${selectedCategory.questCount} quêtes`,
                        es: `${selectedCategory.skillCount} habilidades · ${selectedCategory.questCount} misiones`,
                        de: `${selectedCategory.skillCount} Skills · ${selectedCategory.questCount} Praxis-Quests`,
                        tr: `${selectedCategory.skillCount} beceri · ${selectedCategory.questCount} pratik görev`,
                      })}
                    </p>
                    <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed mt-2">
                      {selectedCategory.description}
                    </p>
                  </div>
                </div>

                {/* Available Core Skills Presentation */}
                {categorySkills.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs font-semibold text-[#C4B5FD] inline-flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                      <span>
                        {t({
                          en: 'Available Core Skills',
                          ar: 'المهارات الأساسية المتاحة',
                          fr: 'Compétences clés disponibles',
                          es: 'Habilidades clave disponibles',
                          de: 'Verfügbare Kernkompetenzen',
                          tr: 'Temel Beceriler',
                        })}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F3F4F6] bg-[#121834]/95 border border-[#8B5CF6]/35 px-3 py-1.5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        >
                          {renderSkillPillIcon(skill)}
                          <span>{skill}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Learning Path & Practical Quests Presentation */}
                <div className="space-y-3.5 pt-3 border-t border-white/10">
                  {categoryPaths.map((path) => (
                    <div
                      key={path.id}
                      className="relative overflow-hidden rounded-2xl border border-[#8B5CF6]/30 bg-gradient-to-br from-[#111633]/95 via-[#0C1026]/95 to-[#171236]/95 p-4 flex items-center justify-between gap-3"
                    >
                      <img
                        src="/assets/decorative/mountain-silhouette-purple.png"
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="pointer-events-none absolute -right-4 bottom-0 w-40 h-16 object-cover object-bottom opacity-45 select-none"
                      />
                      <div className="relative z-10 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-semibold text-[#B6F36A] inline-flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {t({
                                en: 'Learning Path',
                                ar: 'مسار التعلّم',
                                fr: 'Parcours',
                                es: 'Ruta de aprendizaje',
                                de: 'Lernpfad',
                                tr: 'Öğrenme Yolu',
                              })}
                            </span>
                          </span>
                          <KitDifficultyBadge difficulty={path.difficulty} />
                        </div>
                        <p className="font-display text-sm sm:text-[15px] font-bold text-[#F3F4F6] leading-snug">
                          {path.title}
                        </p>
                      </div>
                      <KitStatChip
                        icon="target"
                        label={`${path.questIds.length} ${t({ en: 'quests', ar: 'مهام', fr: 'quêtes', es: 'misiones', de: 'Quests', tr: 'görev' })}`}
                        className="relative z-10 shrink-0"
                      />
                    </div>
                  ))}

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#C4B5FD] inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                      <span>
                        {t({
                          en: 'Practical Quests',
                          ar: 'المهام العملية',
                          fr: 'Quêtes pratiques',
                          es: 'Misiones prácticas',
                          de: 'Praxis-Quests',
                          tr: 'Pratik Görevler',
                        })}
                      </span>
                    </p>
                    <div className="space-y-2">
                      {categoryQuests.slice(0, 3).map((quest) => (
                        <button
                          key={quest.id}
                          type="button"
                          onClick={() => navigate('quest-detail', { questId: quest.id })}
                          className="w-full min-h-[56px] rounded-2xl border border-[#8B5CF6]/25 bg-[#0D1328]/90 hover:border-[#8B5CF6]/70 px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-all group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#131935]/90 border border-[#8B5CF6]/30 p-1 flex items-center justify-center shrink-0">
                            <img
                              src={getQuestPedestalSpritePath(quest.id, quest.categoryId)}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6] group-hover:text-[#B6F36A] leading-snug line-clamp-2 sm:truncate transition-colors">
                              {quest.title}
                            </p>
                            <p className="text-[11px] text-[#9CA3AF] inline-flex items-center gap-2 mt-0.5 tabular-nums">
                              <span>{translateDifficulty(quest.difficulty, preferredLanguage)}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {quest.requirements.length}{' '}
                                {t({ en: 'steps', ar: 'خطوات', fr: 'étapes', es: 'pasos', de: 'Schritte', tr: 'adım' })}
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <KitStatChip
                              icon="sq-emblem-3d"
                              label={`+${quest.xpReward} XP`}
                              tone="lime"
                            />
                            <ChevronRight
                              className={`w-4 h-4 text-[#9CA3AF] group-hover:text-white transition-transform group-hover:translate-x-0.5 ${
                                isAr ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Category Navigation CTA */}
                <button
                  type="button"
                  onClick={() =>
                    navigate('explore', { categoryFilter: selectedCategory.id })
                  }
                  className="sq-btn-primary w-full min-h-[46px] px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>
                    {t({
                      en: `Explore ${selectedCategory.shortName}`,
                      ar: `استكشف ${selectedCategory.shortName}`,
                      fr: `Explorer ${selectedCategory.shortName}`,
                      es: `Explorar ${selectedCategory.shortName}`,
                      de: `${selectedCategory.shortName} entdecken`,
                      tr: `${selectedCategory.shortName} Keşfet`,
                    })}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
