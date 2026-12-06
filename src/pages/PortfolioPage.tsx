import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  MessageSquare,
  Target,
  X,
} from '@/src/components/ui/lucideIcons';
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
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import { copyTextSafely } from '../lib/shareLinks';
import { LearningLanguage, PortfolioProject, ProjectStatus } from '../types/skillquest';

export function PortfolioPage() {
  const { profile, navigate, showToast, preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);

  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const statusLabels: Record<'All' | ProjectStatus, string> = {
    All: ui.common.all,
    Verified: t({
      en: 'Verified',
      ar: 'مُعتمد',
      fr: 'Vérifié',
      es: 'Verificado',
      de: 'Verifiziert',
      tr: 'Doğrulanmış',
    }),
    'Under Review': t({
      en: 'Under Review',
      ar: 'قيد المراجعة',
      fr: 'En révision',
      es: 'En revisión',
      de: 'In Prüfung',
      tr: 'İncelemede',
    }),
  };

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
            <p className="text-xs font-semibold text-[#38BDF8] mb-1">
              {t({
                en: 'Proof of Value',
                ar: 'إثبات القيمة والمهارة',
                fr: 'Preuve de compétence',
                es: 'Prueba de valor',
                de: 'Kompetenznachweis',
                tr: 'Değer Kanıtı',
              })}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
              {ui.nav.portfolio}
            </h1>
            <p className="text-sm text-[#D1D5DB] mt-1">
              {t({
                en: 'Completed quest deliverables, evaluation notes, and demonstrated workplace skills.',
                ar: 'مخرجات المهام المكتملة وملاحظات التقييم والمهارات المهنية الموثقة.',
                fr: 'Livrables de quêtes terminées, retours d’évaluation et compétences démontrées.',
                es: 'Entregables completados, notas de evaluación y habilidades demostradas.',
                de: 'Abgeschlossene Quest-Ergebnisse, Bewertungen und nachgewiesene Fähigkeiten.',
                tr: 'Tamamlanan görev çıktıları, değerlendirme notları ve kanıtlanmış beceriler.',
              })}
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
                  {statusLabels[status]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('quests')}
              className="sq-btn-lime min-h-[42px] px-4 py-2 rounded-xl text-xs md:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>
                {t({
                  en: 'New Quest',
                  ar: 'مهمة جديدة',
                  fr: 'Nouvelle quête',
                  es: 'Nueva misión',
                  de: 'Neue Quest',
                  tr: 'Yeni Görev',
                })}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="sq-card-cyan rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9CA3AF]">
              {t({
                en: 'Published Projects',
                ar: 'المشاريع المنشورة',
                fr: 'Projets publiés',
                es: 'Proyectos publicados',
                de: 'Veröffentlichte Projekte',
                tr: 'Yayınlanan Projeler',
              })}
            </p>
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
            <p className="text-xs text-[#9CA3AF]">
              {t({
                en: 'Verified Deliverables',
                ar: 'المخرجات المعتمدة',
                fr: 'Livrables vérifiés',
                es: 'Entregables verificados',
                de: 'Verifizierte Ergebnisse',
                tr: 'Doğrulanmış Çıktılar',
              })}
            </p>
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
            <p className="text-xs text-[#9CA3AF]">
              {t({
                en: 'Skills Evidenced',
                ar: 'المهارات الموثقة',
                fr: 'Compétences prouvées',
                es: 'Habilidades demostradas',
                de: 'Nachgewiesene Skills',
                tr: 'Kanıtlanan Beceriler',
              })}
            </p>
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
          title={t({
            en: 'No portfolio projects yet',
            ar: 'لا توجد مشاريع في ملف الأعمال بعد',
            fr: 'Aucun projet dans le portfolio',
            es: 'Aún no hay proyectos en el portafolio',
            de: 'Noch keine Portfolio-Projekte',
            tr: 'Henüz portfolyo projesi yok',
          })}
          description={t({
            en: 'Every quest you submit creates a documented project card here with reviewer feedback and verified skill tags.',
            ar: 'كل مهمة تسلمها تنشئ بطاقة مشروع موثقة هنا مع ملاحظات المراجعة ووسوم المهارات.',
            fr: 'Chaque quête soumise crée une fiche projet documentée avec retours et compétences.',
            es: 'Cada misión enviada crea una ficha de proyecto documentada con retroalimentación.',
            de: 'Jede eingereichte Quest erstellt hier eine dokumentierte Projektkarte.',
            tr: 'Gönderdiğin her görev burada değerlendirme notlarıyla bir proje kartı oluşturur.',
          })}
          actionLabel={ui.nav.quests}
          onAction={() => navigate('quests')}
          secondaryLabel={ui.nav.assessment}
          onSecondaryAction={() => navigate('assessment')}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={t({
            en: `No projects marked "${statusLabels[statusFilter]}"`,
            ar: `لا توجد مشاريع بحالة "${statusLabels[statusFilter]}"`,
            fr: `Aucun projet avec le statut "${statusLabels[statusFilter]}"`,
            es: `No hay proyectos marcados como "${statusLabels[statusFilter]}"`,
            de: `Keine Projekte mit Status „${statusLabels[statusFilter]}“`,
            tr: `"${statusLabels[statusFilter]}" durumunda proje yok`,
          })}
          description={t({
            en: 'Switch the filter back to All to inspect your full project archive.',
            ar: 'أعد التصفية إلى الكل لاستعراض أرشيف مشاريعك بالكامل.',
            fr: 'Revenez au filtre Tout pour consulter l’ensemble de vos projets.',
            es: 'Cambia el filtro a Todos para revisar todo tu archivo de proyectos.',
            de: 'Setze den Filter zurück auf Alle, um alle Projekte anzusehen.',
            tr: 'Tüm proje arşivini görmek için filtreyi Tümü olarak değiştir.',
          })}
          actionLabel={t({
            en: 'Show All Projects',
            ar: 'عرض كل المشاريع',
            fr: 'Voir tous les projets',
            es: 'Mostrar todos los proyectos',
            de: 'Alle Projekte anzeigen',
            tr: 'Tüm Projeleri Göster',
          })}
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
                      label={statusLabels[project.status]}
                      tone={isVerified ? 'lime' : 'purple'}
                    />
                  </div>

                  <h2 className="font-display text-lg md:text-xl font-bold text-[#F3F4F6]">
                    {project.title}
                  </h2>
                  <p className="text-sm text-[#D1D5DB] leading-relaxed">{project.summary}</p>

                  <p className="text-xs text-[#9CA3AF]">
                    {t({
                      en: 'Skills:',
                      ar: 'المهارات:',
                      fr: 'Compétences :',
                      es: 'Habilidades:',
                      de: 'Skills:',
                      tr: 'Beceriler:',
                    })}{' '}
                    {project.skillsDemonstrated.join(' · ')}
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
                    {t({
                      en: 'Inspect Evaluation',
                      ar: 'عرض التقييم الكامل',
                      fr: 'Voir l’évaluation',
                      es: 'Ver evaluación',
                      de: 'Bewertung ansehen',
                      tr: 'Değerlendirmeyi İncele',
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void copyTextSafely(project.deliverableUrl);
                      showToast(
                        t({
                          en: 'Deliverable link copied',
                          ar: 'تم نسخ رابط المشروع',
                          fr: 'Lien du livrable copié',
                          es: 'Enlace del entregable copiado',
                          de: 'Projektlink kopiert',
                          tr: 'Çıktı bağlantısı kopyalandı',
                        }),
                        project.deliverableUrl,
                        'info'
                      );
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-[#B6F36A] hover:underline inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {t({
                        en: 'Copy Artifact URL',
                        ar: 'نسخ رابط العمل',
                        fr: 'Copier le lien',
                        es: 'Copiar URL',
                        de: 'URL kopieren',
                        tr: 'Bağlantıyı Kopyala',
                      })}
                    </span>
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
                  {statusLabels[selectedProject.status]} · {selectedProject.submittedAt}
                </p>
                <h2 id="proj-modal-title" className="font-display text-xl font-bold text-[#F3F4F6]">
                  {selectedProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label={ui.common.close}
                className="min-w-[40px] min-h-[40px] rounded-xl border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">
                  {t({
                    en: 'Project Summary',
                    ar: 'ملخص المشروع',
                    fr: 'Résumé du projet',
                    es: 'Resumen del proyecto',
                    de: 'Projektzusammenfassung',
                    tr: 'Proje Özeti',
                  })}
                </h3>
                <p className="text-[#D1D5DB] leading-relaxed">{selectedProject.summary}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">
                  {t({
                    en: 'Builder Reflection',
                    ar: 'ملاحظات المتعلم',
                    fr: 'Réflexion du créateur',
                    es: 'Reflexión del autor',
                    de: 'Reflexion',
                    tr: 'Öğrenci Değerlendirmesi',
                  })}
                </h3>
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
                <h3 className="text-xs font-semibold text-[#9CA3AF] mb-1">
                  {t({
                    en: 'Deliverable Reference',
                    ar: 'رابط المخرج المرجعي',
                    fr: 'Référence du livrable',
                    es: 'Referencia del entregable',
                    de: 'Projekt-Referenz',
                    tr: 'Çıktı Bağlantısı',
                  })}
                </h3>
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
                {ui.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

