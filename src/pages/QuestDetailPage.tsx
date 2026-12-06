import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Loader2,
  Send,
  Square,
} from '@/src/components/ui/lucideIcons';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  KitCategoryBadge,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { QuestBannerIllustration } from '../components/ui/FuturisticIllustrations';
import { useSkillQuest } from '../context/SkillQuestContext';
import {
  getLocalizedLearningPath,
  getLocalizedQuest,
  LEARNING_PATHS,
  QUESTS,
} from '../data/catalog';
import { getLocalizedCategories } from '../data/taxonomy';
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import { buildPiNetDeliverableUrl } from '../lib/shareLinks';
import type { LearningLanguage } from '../types/skillquest';

export function QuestDetailPage() {
  const {
    selectedQuestId,
    profile,
    toggleQuestRequirement,
    submitQuestProject,
    navigate,
    preferredLanguage,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);
  const localizedCategories = getLocalizedCategories(preferredLanguage);

  const rawQuest = QUESTS.find((q) => q.id === selectedQuestId) ?? QUESTS[0];
  const quest = getLocalizedQuest(rawQuest, preferredLanguage);
  const category = localizedCategories.find((c) => c.id === quest.categoryId);
  const rawPath = LEARNING_PATHS.find((p) => p.id === quest.pathId);
  const path = rawPath ? getLocalizedLearningPath(rawPath, preferredLanguage) : undefined;

  const checkedIds = profile.questChecklist[quest.id] ?? [];
  const isCompleted = profile.completedQuestIds.includes(quest.id);
  const taskPct = Math.round((checkedIds.length / Math.max(1, quest.requirements.length)) * 100);

  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'resources'>('overview');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [reflection, setReflection] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmittedTitle, setJustSubmittedTitle] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setShowSubmitForm(false);
    setFormError(null);
    setJustSubmittedTitle(null);
    const deliverableSuffix = translateTriOrMulti(preferredLanguage, {
      en: 'Deliverable',
      ar: 'المشروع النهائي',
      fr: 'Livrable',
      es: 'Entregable',
      de: 'Ergebnis',
      tr: 'Çıktı',
    });
    setProjectTitle(`${quest.title} — ${deliverableSuffix}`);
    setDeliverableUrl('');
    setSummary('');
    setReflection('');
  }, [preferredLanguage, quest.id, quest.title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (projectTitle.trim().length < 4) {
      setFormError(
        t({
          en: 'Please enter a descriptive project title (at least 4 characters).',
          ar: 'يرجى إدخال عنوان واضح للمشروع (4 أحرف على الأقل).',
          fr: 'Veuillez saisir un titre de projet descriptif (au moins 4 caractères).',
          es: 'Ingresa un título descriptivo del proyecto (al menos 4 caracteres).',
          de: 'Bitte gib einen aussagekräftigen Projekttitel ein (mind. 4 Zeichen).',
          tr: 'Lütfen açıklayıcı bir proje başlığı girin (en az 4 karakter).',
        })
      );
      return;
    }
    if (summary.trim().length < 15) {
      setFormError(
        t({
          en: 'Please write a brief summary of what you built (at least 15 characters).',
          ar: 'يرجى كتابة ملخص موجز لما أنجزته (15 حرفاً على الأقل).',
          fr: 'Veuillez rédiger un bref résumé de votre réalisation (au moins 15 caractères).',
          es: 'Escribe un breve resumen de lo que construiste (al menos 15 caracteres).',
          de: 'Bitte verfasse eine kurze Zusammenfassung deines Ergebnisses (mind. 15 Zeichen).',
          tr: 'Lütfen yaptığın çalışmanın kısa bir özetini yaz (en az 15 karakter).',
        })
      );
      return;
    }

    const safeUrl =
      deliverableUrl.trim() || buildPiNetDeliverableUrl(profile.handle, quest.id);

    setIsSubmitting(true);
    try {
      const created = await submitQuestProject(quest.id, {
        projectTitle,
        deliverableUrl: safeUrl,
        summary,
        reflection:
          reflection.trim() ||
          t({
            en: 'Completed all checklist steps and verified output.',
            ar: 'تم إكمال جميع خطوات قائمة التحقق ومراجعة المخرج النهائي.',
            fr: 'Toutes les étapes ont été complétées et le résultat vérifié.',
            es: 'Se completaron todos los pasos y se verificó el resultado.',
            de: 'Alle Checklistenpunkte abgeschlossen und Ergebnis geprüft.',
            tr: 'Tüm kontrol listesi adımları tamamlandı ve çıktı doğrulandı.',
          }),
      });
      setJustSubmittedTitle(created.title);
      setShowSubmitForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('quests')}
        className="min-h-[40px] inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span>{ui.views['quest-detail']}</span>
      </button>

      {/* Quest Header Card with 3D Pedestal & Alpine Banner */}
      <div className="sq-kit-card rounded-2xl p-5 md:p-7 space-y-5">
        <QuestBannerIllustration
          categoryId={quest.categoryId}
          label={category?.shortName ?? ui.nav.quests}
        />

        <div className="space-y-3">
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
            {quest.title}
          </h1>

          {/* Metadata badges row matching Quest Details UI kit */}
          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <KitCategoryBadge categoryId={quest.categoryId} />
            <KitDifficultyBadge difficulty={quest.difficulty} />
            <KitStatChip
              icon="quest-checklist"
              label={`${quest.requirements.length} ${ui.classroom.stepsLabel}`}
            />
            <KitStatChip icon="sq-emblem-3d" label={`+${quest.xpReward} ${ui.common.xp}`} tone="lime" />
            {path && (
              <span className="text-[#9CA3AF]">
                ·{' '}
                {t({
                  en: `Track: ${path.title}`,
                  ar: `المسار: ${path.title}`,
                  fr: `Parcours : ${path.title}`,
                  es: `Ruta: ${path.title}`,
                  de: `Pfad: ${path.title}`,
                  tr: `Yol: ${path.title}`,
                })}
              </span>
            )}
          </div>
        </div>

        {/* Overview | Tasks | Resources Tabs */}
        <div
          role="tablist"
          aria-label="Quest sections"
          className="flex items-center gap-6 border-b border-white/10 pt-2"
        >
          {(
            [
              {
                id: 'overview',
                label: t({
                  en: 'Overview',
                  ar: 'نظرة عامة',
                  fr: 'Aperçu',
                  es: 'Resumen',
                  de: 'Überblick',
                  tr: 'Genel Bakış',
                }),
              },
              {
                id: 'tasks',
                label: `${t({
                  en: 'Tasks',
                  ar: 'المهام',
                  fr: 'Tâches',
                  es: 'Tareas',
                  de: 'Aufgaben',
                  tr: 'Görevler',
                })} (${checkedIds.length}/${quest.requirements.length})`,
              },
              {
                id: 'resources',
                label: t({
                  en: 'Resources',
                  ar: 'المصادر والمعايير',
                  fr: 'Ressources',
                  es: 'Recursos',
                  de: 'Ressourcen',
                  tr: 'Kaynaklar',
                }),
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#8B5CF6] text-[#F3F4F6]'
                    : 'border-transparent text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6 pt-1">
            <div>
              <h2 className="font-display text-base font-bold text-[#F3F4F6] mb-2 inline-flex items-center gap-2">
                <AssetIcon name="lightbulb" size="xs" glow="gold" />
                <span>
                  {t({
                    en: 'Quest Overview',
                    ar: 'وصف المهمة',
                    fr: 'Aperçu de la quête',
                    es: 'Resumen de la misión',
                    de: 'Quest-Überblick',
                    tr: 'Görev Özeti',
                  })}
                </span>
              </h2>
              <p className="text-sm md:text-base text-[#D1D5DB] leading-relaxed">
                {quest.description}
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#F3F4F6] mb-3 inline-flex items-center gap-2">
                <AssetIcon name="target" size="xs" glow="purple" />
                <span>
                  {t({
                    en: 'Learning Objectives',
                    ar: 'الأهداف التعليمية',
                    fr: 'Objectifs d’apprentissage',
                    es: 'Objetivos de aprendizaje',
                    de: 'Lernziele',
                    tr: 'Öğrenme Hedefleri',
                  })}
                </span>
              </h3>
              <ul className="space-y-2.5">
                {quest.learningObjectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-[#D1D5DB] leading-relaxed"
                  >
                    <span className="font-mono-num text-xs font-semibold text-[#B6F36A] mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-4 pt-1">
            <h2 className="font-display text-base font-bold text-[#F3F4F6] inline-flex items-center gap-2">
              <AssetIcon name="quest-checklist" size="xs" glow="lime" />
              <span>
                {t({
                  en: 'Requirements Checklist',
                  ar: 'قائمة المتطلبات التنفيذية',
                  fr: 'Liste des critères',
                  es: 'Lista de requisitos',
                  de: 'Anforderungs-Checkliste',
                  tr: 'Gereksinim Kontrol Listesi',
                })}
              </span>
            </h2>

            <XpProgressTrack
              variant="xp"
              percent={taskPct}
              currentValueLabel={`${checkedIds.length} / ${quest.requirements.length}`}
              targetValueLabel={ui.common.completed}
            />

            <div className="space-y-3">
              {quest.requirements.map((req) => {
                const checked = checkedIds.includes(req.id);
                return (
                  <button
                    key={req.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleQuestRequirement(quest.id, req.id)}
                    className={`w-full text-start rounded-xl border p-4 flex items-start gap-3.5 transition-colors ${
                      checked
                        ? 'border-[#B6F36A]/45 bg-[#B6F36A]/5'
                        : 'border-white/10 bg-[#0D1222]/80 hover:border-[#8B5CF6]/45'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-[#9CA3AF] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#F3F4F6]">{req.label}</p>
                      <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">{req.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4 pt-1">
            <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0D1322]/80 p-4 flex items-start gap-3">
              <AssetIcon name="verified-shield" size="sm" glow="lime" className="shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {t({
                    en: 'Deliverable Guideline',
                    ar: 'دليل المخرج المطلوب',
                    fr: 'Guide du livrable',
                    es: 'Guía del entregable',
                    de: 'Ergebnis-Leitfaden',
                    tr: 'Çıktı Rehberi',
                  })}
                </h2>
                <p className="text-xs text-[#D1D5DB] mt-1 leading-relaxed">
                  {quest.deliverablePrompt}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0D1322]/80 p-4 flex items-start gap-3">
              <AssetIcon name="certificate" size="sm" glow="purple" className="shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#F3F4F6]">
                  {t({
                    en: 'Evaluation Criteria',
                    ar: 'معايير التقييم',
                    fr: 'Critères d’évaluation',
                    es: 'Criterios de evaluación',
                    de: 'Bewertungskriterien',
                    tr: 'Değerlendirme Kriterleri',
                  })}
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                  {t({
                    en: 'Projects are reviewed for clarity of reasoning, concrete real-world applicability, completeness across all three checklist tasks, and concise reflection on tradeoffs.',
                    ar: 'تُقيَّم المشاريع بناءً على وضوح المنهجية، وقابليتها للتطبيق العملي، واكتمال خطوات التحقق الثلاث، وجودة خلاصة الدروس المستفادة.',
                    fr: 'Les projets sont évalués selon la clarté du raisonnement, l’applicabilité concrète, la complétude des trois tâches et l’analyse critique.',
                    es: 'Los proyectos se evalúan por claridad de razonamiento, aplicabilidad real, cumplimiento de los requisitos y reflexión concisa.',
                    de: 'Projekte werden nach Klarheit, Praxistauglichkeit, Vollständigkeit der drei Aufgaben und prägnanter Reflexion bewertet.',
                    tr: 'Projeler; mantık netliği, gerçek dünya uygulanabilirliği, üç kontrol görevinin tamamlanması ve özlü değerlendirme açısından incelenir.',
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Primary Submit Project Action */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1.5 text-[#B6F36A] font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {t({
                    en: 'Quest Completed & Recorded in Portfolio',
                    ar: 'تم إكمال المهمة وحفظها في ملف أعمالك',
                    fr: 'Quête terminée et enregistrée dans votre Portfolio',
                    es: 'Misión completada y guardada en tu Portafolio',
                    de: 'Quest abgeschlossen & im Portfolio gespeichert',
                    tr: 'Görev Tamamlandı ve Portfolyona Kaydedildi',
                  })}
                </span>
              </span>
            ) : (
              <span className="text-[#9CA3AF] tabular-nums">
                {t({
                  en: `${checkedIds.length} of ${quest.requirements.length} checklist tasks complete`,
                  ar: `تم إنجاز ${checkedIds.length} من أصل ${quest.requirements.length} خطوات`,
                  fr: `${checkedIds.length} sur ${quest.requirements.length} tâches complétées`,
                  es: `${checkedIds.length} de ${quest.requirements.length} tareas completadas`,
                  de: `${checkedIds.length} von ${quest.requirements.length} Aufgaben erledigt`,
                  tr: `${quest.requirements.length} adımdan ${checkedIds.length} tamamlandı`,
                })}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitForm((prev) => !prev)}
            className="sq-btn-primary min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>
              {isCompleted
                ? t({
                    en: 'Submit Another Version',
                    ar: 'تقديم نسخة إضافية',
                    fr: 'Soumettre une autre version',
                    es: 'Enviar otra versión',
                    de: 'Weitere Version einreichen',
                    tr: 'Başka Sürüm Gönder',
                  })
                : t({
                    en: 'Submit Project',
                    ar: 'تسليم المشروع',
                    fr: 'Soumettre le projet',
                    es: 'Enviar proyecto',
                    de: 'Projekt einreichen',
                    tr: 'Projeyi Gönder',
                  })}
            </span>
          </button>
        </div>
      </div>

      {/* Success Banner after Submission */}
      {justSubmittedTitle && (
        <div className="rounded-2xl border border-[#B6F36A]/50 bg-[#B6F36A]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#B6F36A] mb-1">
              {t({
                en: 'Submission Recorded',
                ar: 'تم تسجيل التسليم بنجاح',
                fr: 'Soumission enregistrée',
                es: 'Entrega registrada',
                de: 'Einreichung gespeichert',
                tr: 'Gönderim Kaydedildi',
              })}
            </p>
            <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
              {t({
                en: `${justSubmittedTitle} added to your Portfolio`,
                ar: `تمت إضافة «${justSubmittedTitle}» إلى ملف أعمالك`,
                fr: `${justSubmittedTitle} ajouté à votre Portfolio`,
                es: `${justSubmittedTitle} añadido a tu Portafolio`,
                de: `${justSubmittedTitle} zum Portfolio hinzugefügt`,
                tr: `${justSubmittedTitle} portfolyona eklendi`,
              })}
            </h2>
            <p className="text-xs text-[#D1D5DB] mt-1">
              {t({
                en: 'Your XP and skill progress have been updated automatically.',
                ar: 'تم تحديث نقاط الخبرة وتقدم المهارات تلقائياً.',
                fr: 'Vos XP et compétences ont été mis à jour automatiquement.',
                es: 'Tus XP y progreso de habilidades se actualizaron automáticamente.',
                de: 'Deine XP und Skill-Fortschritte wurden automatisch aktualisiert.',
                tr: 'XP ve beceri ilerlemen otomatik olarak güncellendi.',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('portfolio')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] text-[#111827] text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>{ui.nav.portfolio}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Project Submission Form */}
      {showSubmitForm && (
        <form
          onSubmit={handleSubmit}
          className="sq-card rounded-2xl border-[#8B5CF6]/55 p-6 md:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
              {t({
                en: 'Submit Quest Deliverable',
                ar: 'تسليم مخرج المهمة',
                fr: 'Soumettre le livrable',
                es: 'Enviar entregable de la misión',
                de: 'Quest-Ergebnis einreichen',
                tr: 'Görev Çıktısını Gönder',
              })}
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-1">{quest.deliverablePrompt}</p>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="sq-proj-title" className="block text-xs font-medium text-[#D1D5DB]">
                {t({
                  en: 'Project Title',
                  ar: 'عنوان المشروع',
                  fr: 'Titre du projet',
                  es: 'Título del proyecto',
                  de: 'Projekttitel',
                  tr: 'Proje Başlığı',
                })}
              </label>
              <input
                id="sq-proj-title"
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sq-proj-url" className="block text-xs font-medium text-[#D1D5DB]">
                {t({
                  en: 'Deliverable Link (optional)',
                  ar: 'رابط المخرج أو الملف (اختياري)',
                  fr: 'Lien du livrable (optionnel)',
                  es: 'Enlace del entregable (opcional)',
                  de: 'Projekt-Link (optional)',
                  tr: 'Çıktı Bağlantısı (isteğe bağlı)',
                })}
              </label>
              <input
                id="sq-proj-url"
                type="url"
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://notion.so/... / GitHub"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sq-proj-summary" className="block text-xs font-medium text-[#D1D5DB]">
              {t({
                en: 'Deliverable Summary & Outcome',
                ar: 'ملخص المخرج والنتيجة المحققة',
                fr: 'Résumé du livrable et résultat',
                es: 'Resumen y resultado del entregable',
                de: 'Zusammenfassung & Ergebnis',
                tr: 'Çıktı Özeti ve Sonuç',
              })}
            </label>
            <textarea
              id="sq-proj-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              placeholder={t({
                en: 'Describe what you produced, key decisions made, and measurable impact...',
                ar: 'اشرح ما أنجزته وأهم القرارات والنتائج العملية التي حققتها...',
                fr: 'Décrivez ce que vous avez produit, vos choix clés et l’impact mesurable...',
                es: 'Describe lo que produjiste, decisiones clave e impacto medible...',
                de: 'Beschreibe dein Ergebnis, wichtige Entscheidungen und messbare Wirkung...',
                tr: 'Ürettiğin çalışmayı, önemli kararları ve ölçülebilir etkisini açıkla...',
              })}
              className="w-full p-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sq-proj-reflection"
              className="block text-xs font-medium text-[#D1D5DB]"
            >
              {t({
                en: 'Key Takeaway / Lesson Learned',
                ar: 'أهم درس مستفاد من التطبيق',
                fr: 'Point clé / Leçon apprise',
                es: 'Aprendizaje clave / Reflexión',
                de: 'Wichtigste Erkenntnis',
                tr: 'Temel Çıkarım / Öğrenilen Ders',
              })}
            </label>
            <input
              id="sq-proj-reflection"
              type="text"
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder={t({
                en: 'What changed in your approach during this quest?',
                ar: 'ما الذي تحسّن في أسلوب عملك أثناء تنفيذ هذه المهمة؟',
                fr: 'Qu’est-ce qui a évolué dans votre approche ?',
                es: '¿Qué cambió en tu enfoque durante esta misión?',
                de: 'Was hat sich an deinem Vorgehen während dieser Quest verbessert?',
                tr: 'Bu görev sırasında yaklaşımında neler değişti?',
              })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSubmitForm(false)}
              className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#F3F4F6]"
            >
              {ui.common.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] disabled:opacity-60 text-[#111827] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>
                    {t({
                      en: 'Recording Submission...',
                      ar: 'جارٍ حفظ التسليم...',
                      fr: 'Enregistrement...',
                      es: 'Registrando entrega...',
                      de: 'Wird gespeichert...',
                      tr: 'Gönderim kaydediliyor...',
                    })}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {t({
                      en: `Confirm & Claim +${quest.xpReward} XP`,
                      ar: `تأكيد واستلام +${quest.xpReward} XP`,
                      fr: `Confirmer & recevoir +${quest.xpReward} XP`,
                      es: `Confirmar y reclamar +${quest.xpReward} XP`,
                      de: `Bestätigen & +${quest.xpReward} XP erhalten`,
                      tr: `Onayla ve +${quest.xpReward} XP Kazan`,
                    })}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

