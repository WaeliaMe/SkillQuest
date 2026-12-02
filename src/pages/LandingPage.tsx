import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Loader2,
  Play,
  Rocket,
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
import { PiBadgeIcon } from '../components/ui/AuthModal';
import { SkillQuestLogo } from '../components/ui/SkillQuestLogo';
import { useAuth } from '../context/AuthContext';
import { useSkillQuest } from '../context/SkillQuestContext';
import { QUESTS } from '../data/catalog';
import { usePiUser } from '../pi/PiAuth';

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

interface LandingPageProps {
  onOpenLogin?: () => void;
}

export function LandingPage({ onOpenLogin }: LandingPageProps) {
  const { navigate, switchPersona, profile } = useSkillQuest();
  const { isAuthenticated, profileRecord, user: authUser, signOut: authSignOut } = useAuth();
  const { user: piUser, busy: piBusy, signIn: piSignIn, signOut: piSignOut } = usePiUser();
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const handleContinueWithPi = async () => {
    if (piUser) {
      navigate('dashboard');
      return;
    }
    const verified = await piSignIn();
    if (verified) {
      navigate('dashboard');
    }
  };

  return (
    <div className="text-[#F3F4F6] overflow-x-clip">
      {/* Responsive Immersive Hero Section + Blueprint Feature Pillars */}
      <section className="relative w-full overflow-hidden bg-[#0B0F1E]">
        {/* Full-Width Cinematic Upper Hero Stage (extends behind fixed transparent navbar) */}
        <div className="relative w-full overflow-hidden">
          {/* Full-Bleed Responsive Background Artwork */}
          <div className="sq-hero-artwork-frame" aria-hidden="true">
            <div className="sq-hero-artwork-bg" />
          </div>

          {/* Mobile: Balanced gradient scrim preserving landscape subject and crisp text readability */}
          <div
            className="md:hidden pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, rgba(11, 15, 30, 0.56) 0%, rgba(15, 19, 38, 0.34) 44%, rgba(11, 15, 30, 0.68) 84%, #0B0F1E 100%), linear-gradient(90deg, rgba(11, 15, 30, 0.62) 0%, rgba(11, 15, 30, 0.28) 65%, transparent 100%)',
            }}
          />

          {/* Desktop & Tablet: Left readability gradient + subtle top/bottom edge blend */}
          <div
            className="hidden md:block pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(90deg, rgba(11, 15, 30, 0.88) 0%, rgba(11, 15, 30, 0.72) 28%, rgba(11, 15, 30, 0.34) 52%, rgba(11, 15, 30, 0.06) 74%, transparent 100%), linear-gradient(180deg, rgba(11, 15, 30, 0.45) 0%, transparent 18%, transparent 82%, #0B0F1E 100%)',
            }}
          />

          {/* Hero Foreground Content Layered Over Full-Width Background */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pt-24 sm:pt-28 md:pt-28 lg:pt-32 pb-14 sm:pb-16 md:pb-20 lg:pb-24 min-h-[600px] sm:min-h-[640px] lg:min-h-[720px] flex flex-col justify-center">
            <div className="max-w-xl md:max-w-[460px] lg:max-w-[510px] xl:max-w-[540px]">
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

                <div className="w-full max-w-sm space-y-3.5">
                  <button
                    type="button"
                    onClick={() => navigate(isAuthenticated ? 'dashboard' : 'assessment')}
                    className="sq-btn-primary w-full min-h-[50px] px-5 py-3 rounded-full font-semibold text-sm md:text-base flex items-center justify-between gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6F36A]"
                  >
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                      <Rocket className="w-4 h-4 text-white" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span>
                      {isAuthenticated
                        ? `Continue as ${profileRecord?.display_name?.split(' ')[0] || authUser?.email?.split('@')[0] || 'Learner'}`
                        : 'Get Started'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleContinueWithPi()}
                    disabled={piBusy}
                    className="sq-glass-btn w-full min-h-[50px] px-5 py-3 rounded-full text-[#F3F4F6] font-medium text-sm md:text-base flex items-center justify-between gap-3 whitespace-nowrap disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
                  >
                    <PiBadgeIcon className="w-7 h-7 shrink-0" />
                    <span>
                      {piBusy
                        ? 'Connecting to Pi…'
                        : piUser
                          ? `Continue as @${piUser.username}`
                          : 'Continue with Pi'}
                    </span>
                    {piBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#C4B5FD] shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-[#D1D5DB] shrink-0" strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>

                  <div className="flex items-center gap-3 pt-1" aria-hidden="true">
                    <div className="h-px flex-1 bg-white/15" />
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#9CA3AF]">
                      OR
                    </span>
                    <div className="h-px flex-1 bg-white/15" />
                  </div>

                  <div className="text-center text-sm text-[#D1D5DB] pt-0.5">
                    {isAuthenticated || piUser ? (
                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF]">
                        <span>
                          Signed in{piUser ? ` as @${piUser.username}` : authUser?.email ? ` (${authUser.email})` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (piUser) void piSignOut();
                            if (isAuthenticated) void authSignOut();
                          }}
                          className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] underline-offset-4 hover:underline transition-colors"
                        >
                          Sign out
                        </button>
                      </div>
                    ) : (
                      <p>
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => onOpenLogin?.()}
                          className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] rounded"
                        >
                          Log in
                        </button>
                      </p>
                    )}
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

      {/* Interactive Prototype & SkillQuest Identity Showcase */}
      <section className="border-t border-[#8B5CF6]/20 bg-[#0B0F1E]/85 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="sq-kit-card rounded-3xl relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-[#8B5CF6]/15 blur-3xl"
            />
            <img
              src="/assets/ui-elements/pattern-purple-glow.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute -right-10 -bottom-10 w-64 h-44 object-cover opacity-25 mix-blend-screen"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* LEFT 7 COLS: Interactive Prototype with full-area cosmic rocket & gradual bottom blend */}
              <div className="lg:col-span-7 lg:border-r lg:border-white/10 relative overflow-hidden p-5 pt-[240px] pb-7 sm:p-7 sm:pt-[260px] lg:p-8 lg:pr-10 lg:min-h-[465px] flex flex-col justify-end lg:justify-center">
                {/* Full-area cosmic rocket visual spanning edge-to-edge with gradual downward fade */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[430px] sm:h-[520px] lg:inset-0 lg:h-full w-full overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#8B5CF6]/30 blur-3xl"
                  />
                  <img
                    src="/assets/illustrations/cosmic-rocket-stage.webp"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[50%_26%] sm:object-[50%_42%] lg:object-[64%_46%]"
                    style={{
                      maskImage:
                        'linear-gradient(to bottom, #000 0%, #000 46%, rgba(0,0,0,0.82) 60%, rgba(0,0,0,0.42) 76%, rgba(0,0,0,0.12) 90%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, #000 0%, #000 46%, rgba(0,0,0,0.82) 60%, rgba(0,0,0,0.42) 76%, rgba(0,0,0,0.12) 90%, transparent 100%)',
                    }}
                  />
                </div>

                {/* Gradual vertical shading below the rocket so it blends seamlessly into the content & section underneath */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(13, 17, 37, 0.04) 0%, rgba(13, 17, 37, 0.16) 35%, rgba(13, 17, 37, 0.58) 58%, rgba(13, 17, 37, 0.78) 78%, rgba(13, 17, 37, 0.36) 92%, transparent 100%)',
                  }}
                />

                {/* Desktop left readability scrim so headline and buttons stay crisp over full cosmic scene */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(13, 17, 37, 0.90) 0%, rgba(13, 17, 37, 0.72) 32%, rgba(13, 17, 37, 0.28) 58%, transparent 88%)',
                  }}
                />

                <div className="relative z-10 min-w-0 max-w-xl lg:max-w-[430px]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#8B5CF6]/40 bg-[#18143B]/90 text-[11px] font-semibold text-[#C4B5FD] mb-2.5">
                    <Rocket className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                    <span>Interactive Prototype</span>
                  </span>
                  <h2 className="font-display text-2xl sm:text-[26px] lg:text-3xl font-bold text-[#F3F4F6] text-balance leading-tight mb-2.5 drop-shadow-[0_2px_14px_rgba(6,9,20,0.9)]">
                    Start from Level 1 or explore an active Level 4 workspace
                  </h2>
                  <p className="text-sm text-[#D1D5DB] lg:text-[#9CA3AF] leading-relaxed max-w-xl mb-5 drop-shadow-[0_1px_10px_rgba(6,9,20,0.85)]">
                    Test the complete SkillQuest flow locally. Take the calibration assessment as
                    a new learner, or step into Maya Lin&apos;s Level 4 profile with completed
                    quests, XP progression, and evaluated portfolio projects.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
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
                      className="sq-glass-btn min-h-[44px] px-4 py-2.5 rounded-full text-[#F3F4F6] text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Award className="w-4 h-4 text-[#B6F36A]" strokeWidth={1.85} aria-hidden="true" />
                      <span>Explore Level 4 Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDemoModalOpen(true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 hover:border-[#8B5CF6]/55 text-[#D1D5DB] hover:text-[#F3F4F6] text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                      <span>Watch Demo</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT 5 COLS: SkillQuest Identity Panel with standalone transparent trophy */}
              <div className="lg:col-span-5 p-5 pt-2 sm:p-7 sm:pt-3 lg:p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <SkillQuestLogo variant="app-icon" size="md" />
                  <div className="min-w-0">
                    <p className="font-display text-base sm:text-lg font-bold text-[#F3F4F6] leading-tight">
                      SkillQuest Identity
                    </p>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      Verified Skills · Real Deliverables
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center justify-center py-1">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-40 h-28 rounded-full bg-[#8B5CF6]/35 blur-2xl"
                  />
                  <img
                    src="/assets/illustrations/trophy-hero.webp"
                    alt="SkillQuest Achievement Trophy"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-36 h-32 sm:w-44 sm:h-36 object-contain drop-shadow-[0_14px_30px_rgba(245,158,11,0.42)]"
                  />
                </div>

                <ul className="space-y-2.5 text-[13px] sm:text-sm text-[#D1D5DB]">
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#B6F36A]/65 bg-[#B6F36A]/10 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      <Check className="w-3 h-3 text-[#B6F36A]" strokeWidth={2.5} />
                    </span>
                    <span className="leading-snug">
                      Deterministic career path calibration &amp; starter quest matching
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#B6F36A]/65 bg-[#B6F36A]/10 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      <Check className="w-3 h-3 text-[#B6F36A]" strokeWidth={2.5} />
                    </span>
                    <span className="leading-snug">
                      Interactive quest requirements checklist with project submission
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border border-[#B6F36A]/65 bg-[#B6F36A]/10 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      <Check className="w-3 h-3 text-[#B6F36A]" strokeWidth={2.5} />
                    </span>
                    <span className="leading-snug">
                      Persistent XP, level-ups, achievements, and shareable portfolio
                    </span>
                  </li>
                </ul>
              </div>
            </div>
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
