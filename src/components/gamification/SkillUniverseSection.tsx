import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Layers,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { LEARNING_PATHS, QUESTS, SKILL_CATEGORIES } from '../../data/catalog';
import { SkillCategoryId } from '../../types/skillquest';
import {
  AssetIcon,
  getCategoryAssetName,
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

const PLANET_THEMES: Record<SkillCategoryId, PlanetStyle> = {
  'ai-productivity': {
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
  'professional-communication': {
    coreLight: '#ECFCCB',
    coreMid: '#B6F36A',
    coreDeep: '#14532D',
    ringColor: '#B6F36A',
    glowColor: 'rgba(182, 243, 106, 0.6)',
    accentText: 'text-[#B6F36A]',
    xPct: 72,
    yPct: 80,
    ringTilt: -14,
  },
  'business-entrepreneurship': {
    coreLight: '#FEF08A',
    coreMid: '#F59E0B',
    coreDeep: '#451A03',
    ringColor: '#FDE68A',
    glowColor: 'rgba(245, 158, 11, 0.65)',
    accentText: 'text-[#FDE68A]',
    xPct: 28,
    yPct: 80,
    ringTilt: 16,
  },
  'technology-digital': {
    coreLight: '#F5D0FE',
    coreMid: '#A855F7',
    coreDeep: '#311B5C',
    ringColor: '#E879F9',
    glowColor: 'rgba(168, 85, 247, 0.68)',
    accentText: 'text-[#F5D0FE]',
    xPct: 17,
    yPct: 39,
    ringTilt: -24,
  },
};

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
  const theme = PLANET_THEMES[categoryId];
  const assetName = getCategoryAssetName(categoryId);

  const dims =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
      ? 'w-20 h-20'
      : 'w-16 h-16 lg:w-[76px] lg:h-[76px]';

  const iconSize = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 ${dims} ${
        active ? 'scale-110' : 'group-hover:scale-105'
      }`}
    >
      {/* Atmospheric outer aura */}
      <div
        className={`pointer-events-none absolute -inset-3 rounded-full blur-xl transition-opacity duration-300 ${
          active ? 'opacity-85' : 'opacity-35 group-hover:opacity-65'
        }`}
        style={{ background: theme.glowColor }}
        aria-hidden="true"
      />

      {/* Tilted holographic orbital ring */}
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute -inset-3.5 w-[calc(100%+28px)] h-[calc(100%+28px)]"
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
          strokeOpacity={active ? 0.88 : 0.42}
          strokeWidth={active ? 2.2 : 1.3}
          strokeDasharray={categoryId === 'technology-digital' ? '6 4' : undefined}
        />
        {active && <circle cx="112" cy="57" r="3.4" fill="#B6F36A" />}
      </svg>

      {/* 3D Planet Sphere */}
      <div
        className="relative w-full h-full rounded-full flex items-center justify-center overflow-hidden border transition-all duration-300"
        style={{
          background: `radial-gradient(circle at 30% 26%, ${theme.coreLight} 0%, ${theme.coreMid} 42%, ${theme.coreDeep} 100%)`,
          borderColor: active ? '#F3F4F6' : `${theme.ringColor}66`,
          boxShadow: active
            ? `inset -8px -10px 18px rgba(6, 9, 22, 0.78), inset 4px 4px 12px rgba(255,255,255,0.4), 0 0 28px ${theme.glowColor}`
            : `inset -7px -9px 16px rgba(6, 9, 22, 0.8), inset 3px 3px 8px rgba(255,255,255,0.28), 0 0 16px ${theme.glowColor}`,
        }}
      >
        <div
          className="pointer-events-none absolute -top-2 -left-2 w-2/3 h-2/3 rounded-full opacity-35 blur-[2px]"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.75) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        {/* Extracted 3D Asset Icon inside dark glass core disc */}
        <div className="relative z-10 w-[70%] h-[70%] rounded-full bg-[#090D1D]/70 backdrop-blur-sm border border-white/20 flex items-center justify-center">
          <AssetIcon name={assetName} size={iconSize} glow="purple" />
        </div>
      </div>
    </div>
  );
}

export function SkillUniverseSection() {
  const { navigate } = useSkillQuest();
  const [selectedCategoryId, setSelectedCategoryId] = useState<SkillCategoryId>('ai-productivity');

  const selectedCategory = useMemo(
    () => SKILL_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? SKILL_CATEGORIES[0],
    [selectedCategoryId]
  );

  const selectedTheme = PLANET_THEMES[selectedCategory.id];
  const categoryPaths = useMemo(
    () => LEARNING_PATHS.filter((p) => p.categoryId === selectedCategory.id),
    [selectedCategory.id]
  );
  const categoryQuests = useMemo(
    () => QUESTS.filter((q) => q.categoryId === selectedCategory.id),
    [selectedCategory.id]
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
              <span>Interactive Skill Constellation</span>
            </p>
            <h2
              id="skill-universe-heading"
              className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight uppercase text-[#F3F4F6] text-balance"
            >
              EXPLORE YOUR{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C4B5FD] via-[#8B5CF6] to-[#B6F36A]">
                SKILL UNIVERSE
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#D1D5DB] mt-2">
              Discover the skills that move your career forward.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('explore')}
            className="sq-glass-btn min-h-[44px] px-5 py-2 rounded-full text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-[#C4B5FD]" strokeWidth={1.85} aria-hidden="true" />
            <span>Explore All Skills</span>
          </button>
        </div>

        {/* DESKTOP & TABLET: Constellation Stage + Holographic Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* LEFT 7 COLS (Desktop Constellation) */}
          <div className="hidden md:block lg:col-span-7">
            <div className="relative w-full h-[530px] lg:h-[570px] rounded-3xl border border-[#8B5CF6]/30 bg-[#0A0F23]/65 backdrop-blur-md overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
              {/* Central & Outer Orbital SVG Paths */}
              <svg
                viewBox="0 0 600 540"
                className="pointer-events-none absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="universe-core-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
                    <stop offset="60%" stopColor="#4C1D95" stopOpacity="0.1" />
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
                  strokeOpacity="0.22"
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
                  strokeOpacity="0.3"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                  className="sq-orbit-spin-reverse"
                />

                <polygon
                  points={SKILL_CATEGORIES.map((cat) => {
                    const t = PLANET_THEMES[cat.id];
                    return `${t.xPct * 6},${t.yPct * 5.4}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />

                {SKILL_CATEGORIES.map((cat) => {
                  const t = PLANET_THEMES[cat.id];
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
                        strokeOpacity={isActive ? 0.85 : 0.25}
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
                          strokeOpacity="0.38"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Center 3D SkillQuest Emblem Core */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none"
                aria-hidden="true"
              >
                <div className="relative w-24 h-24 lg:w-28 lg:h-28 rounded-full bg-gradient-to-b from-[#2A1759] via-[#151238] to-[#0A0E20] border border-[#C4B5FD]/45 flex items-center justify-center shadow-[0_0_48px_rgba(139,92,246,0.65)]">
                  <div className="absolute -inset-2 rounded-full border border-[#8B5CF6]/35 animate-ping opacity-20" />
                  <AssetIcon name="sq-emblem-3d" size="xl" glow="purple" />
                </div>
                <span className="mt-2 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#DDD6FE]">
                  SkillQuest Core
                </span>
              </div>

              {/* 5 Interactive Glowing Planet Nodes */}
              {SKILL_CATEGORIES.map((category) => {
                const theme = PLANET_THEMES[category.id];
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
                    <div className="mt-2.5 text-center max-w-[146px]">
                      <p
                        className={`font-display text-xs lg:text-[13px] font-bold leading-tight transition-colors ${
                          isSelected ? 'text-[#F3F4F6]' : 'text-[#D1D5DB] group-hover:text-white'
                        }`}
                      >
                        {category.name}
                      </p>
                      <p className="font-mono-num text-[10px] text-[#9CA3AF] mt-0.5 tabular-nums">
                        {category.skillCount} skills · {category.questCount} quests
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MOBILE: Vertical Orbital Exploration Layout */}
          <div className="md:hidden space-y-4">
            <div className="flex flex-col items-center text-center pb-1">
              <div className="relative w-16 h-16 rounded-full bg-gradient-to-b from-[#2A1759] to-[#0D1226] border border-[#C4B5FD]/50 flex items-center justify-center shadow-[0_0_32px_rgba(139,92,246,0.65)]">
                <AssetIcon name="sq-emblem-3d" size="lg" glow="purple" />
              </div>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C4B5FD]">
                Tap a Planet to Explore
              </p>
            </div>

            <div className="relative pl-3">
              <div
                className="pointer-events-none absolute left-[39px] top-6 bottom-6 w-px bg-gradient-to-b from-[#8B5CF6] via-[#38BDF8]/60 to-[#B6F36A]/70"
                aria-hidden="true"
              />
              <div className="space-y-3.5">
                {SKILL_CATEGORIES.map((category, idx) => {
                  const theme = PLANET_THEMES[category.id];
                  const isSelected = category.id === selectedCategory.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(category.id)}
                      aria-pressed={isSelected}
                      className={`group relative w-full min-h-[76px] rounded-2xl p-3.5 flex items-center gap-4 text-left transition-all border ${
                        isSelected
                          ? 'sq-kit-card border-[#A855F7]/75'
                          : 'bg-[#0C1124]/80 border-white/10 hover:border-[#8B5CF6]/45'
                      }`}
                    >
                      <PlanetOrb categoryId={category.id} active={isSelected} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num text-[10px] text-[#9CA3AF]">
                            Orbit 0{idx + 1}
                          </span>
                          <span className={`font-mono-num text-[11px] font-semibold ${theme.accentText}`}>
                            {category.skillCount} skills · {category.questCount} quests
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-[#F3F4F6] mt-0.5 truncate">
                          {category.name}
                        </p>
                        <p className="text-xs text-[#9CA3AF] truncate mt-0.5">
                          {category.outcomeSummary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS (Desktop) / Below Spine (Mobile): Holographic Category Inspector */}
          <div className="lg:col-span-5">
            <div
              key={selectedCategory.id}
              className="sq-kit-card rounded-3xl p-6 sm:p-7 relative overflow-hidden transition-all duration-300"
            >
              <div
                className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full blur-3xl opacity-35 transition-colors duration-300"
                style={{ background: selectedTheme.glowColor }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-5">
                {/* Category Identity Header */}
                <div className="flex items-center gap-4">
                  <PlanetOrb categoryId={selectedCategory.id} active size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <KitCategoryBadge categoryId={selectedCategory.id} />
                      <span className={`text-[11px] font-semibold ${selectedTheme.accentText}`}>
                        Active Sector
                      </span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#F3F4F6] leading-tight">
                      {selectedCategory.name}
                    </h3>
                    <p className="font-mono-num text-xs text-[#9CA3AF] mt-1">
                      {selectedCategory.skillCount} Skills · {selectedCategory.questCount} Practical Quests
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-[#D1D5DB] leading-relaxed">
                  {selectedCategory.description}
                </p>

                {/* Available Skills */}
                {categorySkills.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#C4B5FD] inline-flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                      <span>Available Core Skills</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs font-medium text-[#F3F4F6] bg-[#141C38]/90 border border-[#8B5CF6]/30 px-3 py-1 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Learning Path & Practical Quests */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  {categoryPaths.map((path) => (
                    <div
                      key={path.id}
                      className="rounded-xl border border-[#8B5CF6]/25 bg-[#0B1022]/85 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-semibold text-[#B6F36A] inline-flex items-center gap-1">
                            <Layers className="w-3 h-3" aria-hidden="true" />
                            <span>Learning Path</span>
                          </span>
                          <KitDifficultyBadge difficulty={path.difficulty} />
                        </div>
                        <p className="font-display text-sm font-bold text-[#F3F4F6] truncate">
                          {path.title}
                        </p>
                      </div>
                      <KitStatChip icon="clock" label={`${path.estimatedHours}h`} />
                    </div>
                  ))}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#C4B5FD] inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                      <span>Practical Quests</span>
                    </p>
                    <div className="space-y-2">
                      {categoryQuests.slice(0, 3).map((quest) => (
                        <button
                          key={quest.id}
                          type="button"
                          onClick={() => navigate('quest-detail', { questId: quest.id })}
                          className="w-full min-h-[44px] rounded-xl border border-[#8B5CF6]/25 bg-[#0D1328]/90 hover:border-[#8B5CF6]/70 px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#F3F4F6] group-hover:text-[#B6F36A] truncate transition-colors">
                              {quest.title}
                            </p>
                            <p className="text-[11px] text-[#9CA3AF] inline-flex items-center gap-2 mt-0.5">
                              <span>{quest.difficulty}</span>
                              <span aria-hidden="true">·</span>
                              <span>{quest.estimatedMinutes}m</span>
                            </p>
                          </div>
                          <KitStatChip
                            icon="sq-emblem-3d"
                            label={`+${quest.xpReward} XP`}
                            tone="lime"
                          />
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
                  className="sq-btn-primary w-full min-h-[46px] px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  <span>Explore {selectedCategory.shortName}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
