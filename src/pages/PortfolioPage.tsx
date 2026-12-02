import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  MessageSquare,
  Target,
  X,
} from 'lucide-react';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import {
  AssetIcon,
  getCategoryAssetName,
  KitCategoryBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import { PortfolioProject, ProjectStatus } from '../types/skillquest';

export function PortfolioPage() {
  const { profile, navigate, showToast } = useSkillQuest();
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'All') return profile.portfolioProjects;
    return profile.portfolioProjects.filter((p) => p.status === statusFilter);
  }, [profile.portfolioProjects, statusFilter]);

  const verifiedCount = profile.portfolioProjects.filter((p) => p.status === 'Verified').length;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-7">
      {/* Portfolio Workspace Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/25 bg-[#080D1F] p-5 sm:p-7 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
        <SectionBackdrop section="portfolio" variant="banner" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#38BDF8] mb-1">Proof of Value</p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
              Project Portfolio
            </h1>
            <p className="text-sm text-[#D1D5DB] mt-1">
              Completed quest deliverables, evaluation notes, and demonstrated workplace skills.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Filter projects by status"
              className="inline-flex items-center p-1 rounded-xl sq-tab-group"
            >
              {(['All', 'Verified', 'Under Review'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'sq-btn-primary text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('quests')}
              className="sq-btn-lime min-h-[42px] px-4 py-2 rounded-xl text-xs md:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>New Quest</span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="sq-card-cyan rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9CA3AF]">Published Projects</p>
            <p className="font-mono-num text-2xl font-bold text-[#BAE6FD] tabular-nums mt-1">
              {profile.portfolioProjects.length}
            </p>
          </div>
          <GamificationIconContainer size="md" tone="purple">
            <AssetIcon name="briefcase" size="md" glow="cyan" />
          </GamificationIconContainer>
        </div>
        <div className="sq-card-lime rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9CA3AF]">Verified Deliverables</p>
            <p className="font-mono-num text-2xl font-bold text-[#B6F36A] tabular-nums mt-1">
              {verifiedCount}
            </p>
          </div>
          <GamificationIconContainer size="md" tone="lime">
            <AssetIcon name="verified-shield" size="md" glow="lime" />
          </GamificationIconContainer>
        </div>
        <div className="col-span-2 sm:col-span-1 sq-card-gold rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9CA3AF]">Skills Evidenced</p>
            <p className="font-mono-num text-2xl font-bold text-[#FDE68A] tabular-nums mt-1">
              {profile.skillsProgress.length}
            </p>
          </div>
          <GamificationIconContainer size="md" tone="gold">
            <AssetIcon name="certificate" size="md" glow="gold" />
          </GamificationIconContainer>
        </div>
      </div>

      {/* Projects Grid */}
      {profile.portfolioProjects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No portfolio projects yet"
          description="Every quest you submit creates a documented project card here with reviewer feedback and verified skill tags."
          actionLabel="Browse Practical Quests"
          onAction={() => navigate('quests')}
          secondaryLabel="Take Skill Assessment"
          onSecondaryAction={() => navigate('assessment')}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={`No projects marked "${statusFilter}"`}
          description="Switch the filter back to All to inspect your full project archive."
          actionLabel="Show All Projects"
          onAction={() => setStatusFilter('All')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => {
            const assetName = getCategoryAssetName(project.categoryId);
            const isVerified = project.status === 'Verified';
            return (
              <div
                key={project.id}
                className="sq-kit-card-interactive rounded-2xl p-6 flex flex-col justify-between space-y-5 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <GamificationIconContainer
                        size="md"
                        tone={isVerified ? 'lime' : 'purple'}
                        className="group-hover:scale-105 transition-transform"
                      >
                        <AssetIcon name={assetName} size="md" glow={isVerified ? 'lime' : 'purple'} />
                      </GamificationIconContainer>
                      <div className="space-y-1">
                        <KitCategoryBadge categoryId={project.categoryId} />
                        <p className="text-xs text-[#9CA3AF] tabular-nums">{project.submittedAt}</p>
                      </div>
                    </div>
                    <KitStatChip
                      icon={isVerified ? 'verified-shield' : 'clock'}
                      label={project.status}
                      tone={isVerified ? 'lime' : 'purple'}
                    />
                  </div>

                  <h2 className="font-display text-lg md:text-xl font-bold text-[#F3F4F6]">
                    {project.title}
                  </h2>
                  <p className="text-sm text-[#D1D5DB] leading-relaxed">{project.summary}</p>

                  <p className="text-xs text-[#9CA3AF]">
                    Skills: {project.skillsDemonstrated.join(' · ')}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0D1322]/80 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F3F4F6]">
                    <MessageSquare className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                    <span>{project.evaluatorRole}</span>
                  </div>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {project.evaluationFeedback}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] hover:border-[#8B5CF6]/65 text-xs font-medium text-[#F3F4F6] transition-colors"
                  >
                    Inspect Evaluation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(project.deliverableUrl);
                      showToast('Deliverable link copied', project.deliverableUrl, 'info');
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-[#B6F36A] hover:underline inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Artifact URL</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proj-modal-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl sq-card rounded-2xl p-6 md:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#B6F36A] font-semibold mb-1">
                  {selectedProject.status} · {selectedProject.submittedAt}
                </p>
                <h2 id="proj-modal-title" className="font-display text-xl font-bold text-[#F3F4F6]">
                  {selectedProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="min-w-[40px] min-h-[40px] rounded-xl border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">Project Summary</h3>
                <p className="text-[#D1D5DB] leading-relaxed">{selectedProject.summary}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">Builder Reflection</h3>
                <p className="text-[#D1D5DB] leading-relaxed">{selectedProject.reflection}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0D1322] p-4">
                <h3 className="text-xs font-semibold text-[#A78BFA] mb-1">
                  {selectedProject.evaluatorRole}
                </h3>
                <p className="text-xs text-[#D1D5DB] leading-relaxed">
                  {selectedProject.evaluationFeedback}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">Deliverable Reference</h3>
                <p className="font-mono-num text-xs text-[#B6F36A] break-all">
                  {selectedProject.deliverableUrl}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="sq-btn-primary min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
