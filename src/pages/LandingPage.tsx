import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  FeaturePillarsBlueprintSection,
  HowSkillQuestWorksBlueprintSection,
} from '../components/gamification/LandingFeatureAndStages';
import { QuestCard } from '../components/gamification/QuestCard';
import { SkillUniverseSection } from '../components/gamification/SkillUniverseSection';
import {
  AssetIcon,
  AssetIconName,
  MountainBackdrop,
  PlatformStage,
} from '../components/ui/AssetKitPrimitives';
import { SkillQuestLogo } from '../components/ui/SkillQuestLogo';
import { useSkillQuest } from '../context/SkillQuestContext';
import { QUESTS } from '../data/catalog';

const STAGES: {
  step: string;
  title: string;
  description: string;
  asset: AssetIconName;
}[] = [
  {
    step: '01. Learn',
    title: 'Calibrated Skill Paths',
    description:
      'Skip generic video playlists. Follow focused learning tracks structured around practical workplace capabilities and clear career outcomes.',
    asset: 'learn-books',
  },
  {
    step: '02. Quest',
    title: 'Real-World Challenges',
    description:
      'Apply every concept immediately through scoped quests with concrete requirements, realistic briefs, and measurable XP milestones.',
    asset: 'quest-checklist',
  },
  {
    step: '03. Prove',
    title: 'Verified Project Portfolio',
    description:
      'Every completed quest produces a tangible deliverable—SOPs, teardown audits, decision memos, or schemas—saved to your portfolio.',
    asset: 'code-laptop',
  },
  {
    step: '04. Grow',
    title: 'Compounding Career Equity',
    description:
      'Track skill proficiency across domains, unlock earned milestone achievements, and share a credible body of work with clients or hiring teams.',
    asset: 'trophy-laurel',
  },
];

const FEATURED_QUESTS = [
  QUESTS.find((q) => q.id === 'quest-ai-research') ?? QUESTS[0],
  QUESTS.find((q) => q.id === 'quest-mkt-campaign') ?? QUESTS[1],
  QUESTS.find((q) => q.id === 'quest-biz-validation') ?? QUESTS[2],
];

export function LandingPage() {
  const { navigate, switchPersona, profile } = useSkillQuest();
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="text-[#F3F4F6]">
      {/* Responsive Immersive Hero Section + Blueprint Feature Pillars */}
      <section className="relative w-full overflow-hidden bg-[#0B0F1E]">
        {/* Bounded Upper Hero Stage */}
        <div className="relative w-full overflow-hidden">
          <div className="relative max-w-[1440px] mx-auto">
            {/* Responsive CSS Background Artwork (Media-queried size & position for mobile, tablet & desktop) */}
            <div className="sq-hero-artwork-frame" aria-hidden="true">
              <div className="sq-hero-artwork-bg sq-hero-bg-drift" />
            </div>

            {/* Mobile: Subtle dark purple/indigo gradient overlay keeping artwork bright & clear while preserving text readability */}
            <div
              className="md:hidden pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11, 15, 30, 0.36) 0%, rgba(30, 22, 68, 0.2) 40%, rgba(17, 15, 42, 0.44) 80%, #0B0F1E 100%), linear-gradient(90deg, rgba(11, 15, 30, 0.52) 0%, rgba(17, 15, 42, 0.24) 55%, rgba(11, 15, 30, 0.1) 100%)',
              }}
            />

            {/* Desktop & Tablet: Left readability scrim keeping text crisp while preserving full emblem & mountain path */}
            <div
              className="hidden md:block pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(90deg, #0B0F1E 0%, rgba(11, 15, 30, 0.94) 28%, rgba(13, 18, 35, 0.64) 45%, rgba(17, 24, 39, 0.16) 62%, transparent 78%)',
              }}
            />

            {/* Subtle atmospheric purple & lime lighting */}
            <div
              className="pointer-events-none absolute -top-24 -left-20 w-[280px] md:w-[420px] h-[280px] md:h-[420px] rounded-full bg-[#8B5CF6]/18 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/3 right-1/4 w-[220px] md:w-[340px] h-[220px] md:h-[340px] rounded-full bg-[#A855F7]/14 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-6 right-12 w-[180px] md:w-[260px] h-[180px] md:h-[260px] rounded-full bg-[#B6F36A]/10 blur-3xl"
              aria-hidden="true"
            />

            {/* Hero Foreground Content Layered Over Responsive Background */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pt-12 sm:pt-16 md:pt-16 lg:pt-20 pb-10 sm:pb-12 md:pb-10 lg:pb-12 md:min-h-[420px] lg:min-h-[480px] flex flex-col justify-center">
              <div className="max-w-xl md:max-w-[420px] lg:max-w-[475px] xl:max-w-[530px]">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#8B5CF6]/45 bg-[#16133A]/85 backdrop-blur-md text-xs font-semibold text-[#DDD6FE] mb-4 shadow-[0_0_20px_-6px_rgba(139,92,246,0.55)]">
                  <AssetIcon name="sq-emblem-3d" size="xs" glow="purple" />
                  <span>AI-Powered Career Quests</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-balance mb-5 drop-shadow-[0_6px_28px_rgba(6,9,20,0.95)]">
                  <span className="block text-[#F3F4F6]">Learn Skills.</span>
                  <span className="block text-[#F3F4F6]">Complete Quests.</span>
                  <span className="block text-[#B6F36A]">Prove Your Value.</span>
                </h1>
                <p className="text-base md:text-lg text-[#E5E7EB] leading-relaxed max-w-lg mb-8 drop-shadow-[0_2px_14px_rgba(6,9,20,0.95)]">
                  An AI-powered career learning platform that helps you develop in-demand skills, build
                  real projects, and grow your career.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('assessment')}
                    className="sq-btn-primary min-h-[48px] px-7 py-3 rounded-full font-semibold text-sm md:text-base inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6F36A]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoModalOpen(true)}
                    className="sq-glass-btn min-h-[48px] px-6 py-3 rounded-full text-[#F3F4F6] font-medium text-sm md:text-base inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
                  >
                    <AssetIcon name="play-video" size="xs" glow="purple" />
                    <span>Watch Demo</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Features 2x2 Illuminated 3D Panels */}
        <FeaturePillarsBlueprintSection />
      </section>

      {/* Four Stages: Learn, Quest, Prove, Grow on 3D Pedestals */}
      <HowSkillQuestWorksBlueprintSection />

      {/* Interactive Skill Universe */}
      <SkillUniverseSection />

      {/* Featured Quests Showcase ("Try Real-World Challenges") */}
      <section
        aria-labelledby="featured-quests-heading"
        className="relative overflow-hidden border-t border-[#8B5CF6]/20 bg-[#0A0E1F] py-14 md:py-20"
      >
        <MountainBackdrop className="h-[190px] sm:h-[240px]" opacity={0.35} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#8B5CF6]/15 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#8B5CF6]/45 bg-[#19153E]/85 text-[11px] font-semibold text-[#EDE9FE] mb-3">
                <AssetIcon name="target" size="xs" glow="purple" />
                <span>Featured Quests</span>
              </span>
              <h2
                id="featured-quests-heading"
                className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F3F4F6] text-balance"
              >
                Try Real-World <span className="text-[#B6F36A]">Challenges</span>
              </h2>
              <p className="text-sm sm:text-base text-[#9CA3AF] mt-1.5 max-w-2xl">
                Practical quests that build in-demand workplace capabilities and verifiable portfolio deliverables.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('quests')}
              className="sq-glass-btn min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold text-[#F3F4F6] inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              <span>View All Quests</span>
              <ArrowRight className="w-4 h-4 text-[#B6F36A]" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURED_QUESTS.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={profile.completedQuestIds.includes(quest.id)}
                checkedCount={(profile.questChecklist[quest.id] ?? []).length}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demo Mode & Brand System Section */}
      <section className="border-t border-[#8B5CF6]/20 bg-[#0B0F1E]/85 py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#C4B5FD] mb-2 inline-flex items-center gap-1.5">
              <AssetIcon name="rocket" size="xs" glow="purple" />
              <span>Interactive Prototype</span>
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#F3F4F6] text-balance mb-3">
              Start from Level 1 or explore an active Level 4 workspace
            </h2>
            <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed max-w-2xl mb-6">
              Test the complete SkillQuest flow locally. Take the calibration assessment as a new
              learner, or step into Maya Lin&apos;s Level 4 profile with completed quests, XP
              progression, and evaluated portfolio projects.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (profile.personaId !== 'fresh') switchPersona('fresh');
                  navigate('assessment');
                }}
                className="sq-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                <span>Start Fresh Assessment (Lv.1)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (profile.personaId !== 'experienced') switchPersona('experienced');
                  navigate('dashboard');
                }}
                className="sq-glass-btn min-h-[44px] px-5 py-2.5 rounded-full text-[#F3F4F6] text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Award className="w-4 h-4 text-[#B6F36A]" strokeWidth={1.85} aria-hidden="true" />
                <span>Explore Level 4 Demo</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 sq-kit-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <SkillQuestLogo variant="app-icon" size="md" />
                <div>
                  <p className="font-display text-sm font-bold text-[#F3F4F6]">
                    SkillQuest Identity
                  </p>
                  <p className="text-xs text-[#9CA3AF]">Verified Skills · Real Deliverables</p>
                </div>
              </div>
              <PlatformStage asset="sq-emblem-3d" size="sm" glow="purple" float={false} />
            </div>

            <ul className="space-y-3 text-sm text-[#D1D5DB]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Deterministic career path calibration &amp; starter quest matching</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Interactive quest requirements checklist with project submission</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Persistent XP, level-ups, achievements, and shareable portfolio</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 py-8 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <div className="flex items-center gap-3">
            <SkillQuestLogo variant="horizontal" size="sm" />
            <span aria-hidden="true">·</span>
            <span>Learn Skills. Complete Quests. Prove Your Value.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="hover:text-[#F3F4F6] transition-colors"
            >
              Explore Skills
            </button>
            <button
              type="button"
              onClick={() => navigate('quests')}
              className="hover:text-[#F3F4F6] transition-colors"
            >
              Quests
            </button>
            <button
              type="button"
              onClick={() => navigate('portfolio')}
              className="hover:text-[#F3F4F6] transition-colors"
            >
              Portfolio
            </button>
          </div>
        </div>
      </footer>

      {/* Watch Demo Interactive Walkthrough Modal */}
      {demoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl sq-card rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <SkillQuestLogo variant="app-icon" size="md" />
                <div>
                  <p className="text-xs font-semibold text-[#B6F36A]">Platform Walkthrough</p>
                  <h2 id="demo-modal-title" className="font-display text-xl font-bold text-[#F3F4F6]">
                    How SkillQuest Turns Practice Into Proof
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                aria-label="Close walkthrough"
                className="min-w-[40px] min-h-[40px] rounded-xl border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="sq-kit-card rounded-2xl p-4 flex items-center gap-3"
                >
                  <PlatformStage asset={stage.asset} size="sm" glow="purple" float={false} />
                  <div>
                    <p className="font-mono-num text-[11px] font-semibold text-[#B6F36A]">
                      {stage.step}
                    </p>
                    <p className="font-display text-sm font-bold text-[#F3F4F6] mt-0.5">
                      {stage.title}
                    </p>
                    <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                      {stage.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#9CA3AF]">
                Jump directly into the interactive workspace as Maya (Lv.4) or calibrate your own path.
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    if (profile.personaId !== 'experienced') switchPersona('experienced');
                    navigate('dashboard');
                  }}
                  className="sq-glass-btn min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold text-[#F3F4F6]"
                >
                  Launch Level 4 Demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    navigate('assessment');
                  }}
                  className="sq-btn-primary min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
