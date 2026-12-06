import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Loader2,
  Sparkles,
  Target,
} from '@/src/components/ui/lucideIcons';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitDifficultyBadge,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import { getLocalizedLearningPath, LEARNING_PATHS, normalizeCategoryId, QUESTS } from '../data/catalog';
import { getLocalizedCategories } from '../data/taxonomy';
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import {
  AssessmentAnswers,
  AssessmentResult,
  DifficultyLevel,
  LearningLanguage,
  SkillCategoryId,
} from '../types/skillquest';

const CAREER_GOALS: {
  id: AssessmentAnswers['careerGoal'];
  title: Record<LearningLanguage, string>;
  detail: Record<LearningLanguage, string>;
}[] = [
  {
    id: 'pivot',
    title: {
      en: 'Transition into a new digital role',
      ar: 'الانتقال إلى دور رقمي جديد',
      fr: 'Évoluer vers un nouveau rôle numérique',
      es: 'Hacer transición a un nuevo rol digital',
      de: 'In eine neue digitale Rolle wechseln',
      tr: 'Yeni bir dijital role geçiş yapmak',
    },
    detail: {
      en: 'Build demonstrable proof to bridge into AI operations, growth, or product roles.',
      ar: 'ابنِ أعمالاً ملموسة تؤهلك لأدوار الذكاء الاصطناعي أو النمو أو إدارة المنتجات.',
      fr: 'Créez des preuves concrètes pour accéder aux métiers IA, croissance ou produit.',
      es: 'Construye evidencia práctica para pasar a roles de IA, crecimiento o producto.',
      de: 'Erstelle belastbare Arbeitsproben für KI-Operations-, Growth- oder Produktrollen.',
      tr: 'Yapay zeka operasyonları, büyüme veya ürün rollerine geçmek için somut kanıtlar üret.',
    },
  },
  {
    id: 'freelance',
    title: {
      en: 'Win freelance & consulting clients',
      ar: 'جذب عملاء العمل الحر والاستشارات',
      fr: 'Attirer des clients freelance & conseil',
      es: 'Conseguir clientes freelance y consultoría',
      de: 'Freelance- & Beratungskunden gewinnen',
      tr: 'Serbest ve danışmanlık müşterileri kazanmak',
    },
    detail: {
      en: 'Package repeatable deliverables like conversion audits, SOPs, or pricing models.',
      ar: 'جهّز مخرجات قابلة للتكرار مثل تدقيق التحويل وأدلة الإجراءات ونماذج التسعير.',
      fr: 'Structurez des livrables reproductibles comme des audits, SOP ou modèles tarifaires.',
      es: 'Empaqueta entregables repetibles como auditorías, SOPs o modelos de precios.',
      de: 'Schnüre wiederholbare Leistungen wie Conversion-Audits, SOPs oder Preismodelle.',
      tr: 'Dönüşüm denetimleri, SOP’ler veya fiyatlandırma modelleri gibi çıktılar paketle.',
    },
  },
  {
    id: 'advancement',
    title: {
      en: 'Advance in my current role',
      ar: 'التطور والترقية في عملي الحالي',
      fr: 'Progresser dans mon poste actuel',
      es: 'Avanzar en mi puesto actual',
      de: 'In meiner aktuellen Rolle aufsteigen',
      tr: 'Mevcut rolümde yükselmek',
    },
    detail: {
      en: 'Sharpen executive writing, workflow automation, and systems clarity at work.',
      ar: 'طوّر الكتابة التنفيذية وأتمتة سير العمل ووضوح الأنظمة في بيئة عملك.',
      fr: 'Affinez rédaction exécutive, automatisation des flux et clarté des systèmes.',
      es: 'Perfecciona redacción ejecutiva, automatización de flujos y claridad sistémica.',
      de: 'Schärfe Management-Kommunikation, Workflow-Automatisierung und Systemklarheit.',
      tr: 'Yönetici iletişimi, iş akışı otomasyonu ve sistem netliğini güçlendir.',
    },
  },
  {
    id: 'startup',
    title: {
      en: 'Launch or scale a venture',
      ar: 'إطلاق مشروع أو توسيعه',
      fr: 'Lancer ou développer un projet',
      es: 'Lanzar o escalar un emprendimiento',
      de: 'Ein Venture starten oder skalieren',
      tr: 'Bir girişim başlatmak veya büyütmek',
    },
    detail: {
      en: 'Validate customer demand, model unit economics, and plan lean product launches.',
      ar: 'تحقق من طلب العملاء، احسب اقتصاديات الوحدة، وخطط لإطلاق منتج رشيق.',
      fr: 'Validez la demande client, modélisez l’économie unitaire et lancez efficacement.',
      es: 'Valida la demanda, modela economía unitaria y planifica lanzamientos ágiles.',
      de: 'Validiere Kundennachfrage, modelliere Unit Economics und plane schlanke Launches.',
      tr: 'Müşteri talebini doğrula, birim ekonomisini modelle ve yalın ürün lansmanı planla.',
    },
  },
];

const EXPERIENCE_LEVELS: {
  id: DifficultyLevel;
  title: Record<LearningLanguage, string>;
  detail: Record<LearningLanguage, string>;
}[] = [
  {
    id: 'Beginner',
    title: {
      en: 'Beginner — Building foundations',
      ar: 'مبتدئ — بناء الأساسيات',
      fr: 'Débutant — Construire les bases',
      es: 'Principiante — Construyendo bases',
      de: 'Anfänger — Grundlagen aufbauen',
      tr: 'Başlangıç — Temelleri kurma',
    },
    detail: {
      en: 'New to structured digital workflows; prefer guided step-by-step quests.',
      ar: 'جديد على مسارات العمل الرقمية المنظمة وتفضّل المهام الموجهة خطوة بخطوة.',
      fr: 'Nouveau aux flux numériques structurés ; vous préférez un guidage pas à pas.',
      es: 'Nuevo en flujos digitales estructurados; prefieres misiones guiadas paso a paso.',
      de: 'Neu in strukturierten digitalen Workflows; geführte Schritt-für-Schritt-Quests.',
      tr: 'Yapılandırılmış dijital iş akışlarında yeni; adım adım rehberli görevler.',
    },
  },
  {
    id: 'Intermediate',
    title: {
      en: 'Intermediate — Ready to ship',
      ar: 'متوسط — جاهز للتنفيذ والإنتاج',
      fr: 'Intermédiaire — Prêt à livrer',
      es: 'Intermedio — Listo para construir',
      de: 'Mittelstufe — Bereit zur Umsetzung',
      tr: 'Orta — Üretmeye hazır',
    },
    detail: {
      en: 'Have practical work experience and want sharper frameworks and portfolio artifacts.',
      ar: 'لديك خبرة عملية وتريد أطراً أدق ومشاريع موثقة لملف أعمالك.',
      fr: 'Vous avez une expérience pratique et souhaitez des cadres plus affûtés.',
      es: 'Tienes experiencia práctica y buscas mejores marcos y piezas de portafolio.',
      de: 'Du hast Praxiserfahrung und möchtest präzisere Frameworks und Portfolio-Belege.',
      tr: 'Pratik deneyime sahipsin ve daha keskin çerçeveler ile portfolyo çıktıları istiyorsun.',
    },
  },
  {
    id: 'Advanced',
    title: {
      en: 'Advanced — Systems & strategy',
      ar: 'متقدم — الأنظمة والاستراتيجية',
      fr: 'Avancé — Systèmes & stratégie',
      es: 'Avanzado — Sistemas y estrategia',
      de: 'Fortgeschritten — Systeme & Strategie',
      tr: 'İleri — Sistemler ve strateji',
    },
    detail: {
      en: 'Comfortable with complex specs, cohorts, and cross-functional automation.',
      ar: 'متمكن من المواصفات المعقدة وتحليل المجموعات والأتمتة متعددة الفرق.',
      fr: 'À l’aise avec les spécifications complexes, cohortes et l’automatisation.',
      es: 'Cómodo con especificaciones complejas, cohortes y automatización avanzada.',
      de: 'Sicher im Umgang mit komplexen Spezifikationen, Kohorten und Automatisierung.',
      tr: 'Karmaşık şartnameler, kohortlar ve ekipler arası otomasyon konusunda rahatsın.',
    },
  },
];

const WEEKLY_HOURS: {
  id: AssessmentAnswers['weeklyHours'];
  title: Record<LearningLanguage, string>;
  detail: Record<LearningLanguage, string>;
}[] = [
  {
    id: '2-4',
    title: {
      en: '2–4 hours per week',
      ar: '2–4 ساعات أسبوعياً',
      fr: '2 à 4 heures par semaine',
      es: '2–4 horas por semana',
      de: '2–4 Stunden pro Woche',
      tr: 'Haftada 2–4 saat',
    },
    detail: {
      en: 'Steady pace · 1 focused quest per week (350 XP weekly goal).',
      ar: 'وتيرة ثابتة · مهمة مركزة واحدة أسبوعياً (هدف 350 XP أسبوعياً).',
      fr: 'Rythme régulier · 1 quête ciblée par semaine (objectif 350 XP).',
      es: 'Ritmo constante · 1 misión enfocada por semana (meta 350 XP).',
      de: 'Stetiges Tempo · 1 fokussierte Quest pro Woche (350 XP Wochenziel).',
      tr: 'Düzenli tempo · Haftada 1 odaklı görev (350 XP haftalık hedef).',
    },
  },
  {
    id: '5-8',
    title: {
      en: '5–8 hours per week',
      ar: '5–8 ساعات أسبوعياً',
      fr: '5 à 8 heures par semaine',
      es: '5–8 horas por semana',
      de: '5–8 Stunden pro Woche',
      tr: 'Haftada 5–8 saat',
    },
    detail: {
      en: 'Momentum pace · 2 quests per week (600 XP weekly goal).',
      ar: 'وتيرة متصاعدة · مهمتان أسبوعياً (هدف 600 XP أسبوعياً).',
      fr: 'Rythme dynamique · 2 quêtes par semaine (objectif 600 XP).',
      es: 'Buen ritmo · 2 misiones por semana (meta 600 XP).',
      de: 'Starkes Tempo · 2 Quests pro Woche (600 XP Wochenziel).',
      tr: 'Güçlü tempo · Haftada 2 görev (600 XP haftalık hedef).',
    },
  },
  {
    id: '9+',
    title: {
      en: '9+ hours per week',
      ar: 'أكثر من 9 ساعات أسبوعياً',
      fr: '9+ heures par semaine',
      es: '9+ horas por semana',
      de: '9+ Stunden pro Woche',
      tr: 'Haftada 9+ saat',
    },
    detail: {
      en: 'Accelerated sprint · 3+ quests per week (950 XP weekly goal).',
      ar: 'انطلاقة مكثفة · 3+ مهام أسبوعياً (هدف 950 XP أسبوعياً).',
      fr: 'Sprint accéléré · 3+ quêtes par semaine (objectif 950 XP).',
      es: 'Sprint acelerado · 3+ misiones por semana (meta 950 XP).',
      de: 'Intensiv-Sprint · 3+ Quests pro Woche (950 XP Wochenziel).',
      tr: 'Hızlandırılmış sprint · Haftada 3+ görev (950 XP haftalık hedef).',
    },
  },
];

export function AssessmentPage() {
  const { profile, completeAssessment, navigate, preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);
  const localizedCategories = getLocalizedCategories(preferredLanguage);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [careerGoal, setCareerGoal] = useState<AssessmentAnswers['careerGoal']>(
    profile.assessmentResult?.answers.careerGoal ?? 'pivot'
  );
  const [experienceLevel, setExperienceLevel] = useState<DifficultyLevel>(
    profile.assessmentResult?.answers.experienceLevel ?? 'Beginner'
  );
  const [weeklyHours, setWeeklyHours] = useState<AssessmentAnswers['weeklyHours']>(
    profile.assessmentResult?.answers.weeklyHours ?? '5-8'
  );
  const [focusCategory, setFocusCategory] = useState<SkillCategoryId>(
    profile.assessmentResult?.answers.focusCategory
      ? normalizeCategoryId(profile.assessmentResult.answers.focusCategory)
      : 'artificial-intelligence'
  );

  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const progressPct = result ? 100 : Math.round((step / 4) * 100);

  const handleFinish = () => {
    setIsCalculating(true);
    window.setTimeout(() => {
      const computed = completeAssessment({
        careerGoal,
        experienceLevel,
        weeklyHours,
        focusCategory,
      });
      setResult(computed);
      setIsCalculating(false);
    }, 500);
  };

  if (isCalculating) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="sq-card rounded-2xl p-10 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin mb-4" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-[#F3F4F6] mb-2">
            {t({
              en: 'Calibrating your learning roadmap',
              ar: 'جارٍ معايرة خارطة التعلّم الخاصة بك',
              fr: 'Calibration de votre feuille de route',
              es: 'Calibrando tu ruta de aprendizaje',
              de: 'Dein Lernpfad wird kalibriert',
              tr: 'Öğrenme yol haritan kalibre ediliyor',
            })}
          </h1>
          <p className="text-sm text-[#9CA3AF]">
            {t({
              en: 'Matching your goal, availability, and experience level against SkillQuest tracks.',
              ar: 'مطابقة هدفك ووقتك ومستوى خبرتك مع مسارات SkillQuest المناسبة.',
              fr: 'Adaptation de votre objectif, temps disponible et niveau aux parcours SkillQuest.',
              es: 'Ajustando tu objetivo, tiempo y nivel con las rutas de SkillQuest.',
              de: 'Abgleich deines Ziels, deiner Zeit und Erfahrung mit SkillQuest-Pfaden.',
              tr: 'Hedefin, müsaitliğin ve deneyimin SkillQuest yollarıyla eşleştiriliyor.',
            })}
          </p>
        </div>
      </div>
    );
  }

  if (result) {
    const rawPrimary = LEARNING_PATHS.find((p) => p.id === result.recommendedPathId);
    const rawSecondary = LEARNING_PATHS.find((p) => p.id === result.secondaryPathId);
    const primaryPath = rawPrimary ? getLocalizedLearningPath(rawPrimary, preferredLanguage) : undefined;
    const secondaryPath = rawSecondary
      ? getLocalizedLearningPath(rawSecondary, preferredLanguage)
      : undefined;
    const starterQuests = QUESTS.filter((q) => result.starterQuestIds.includes(q.id));

    return (
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-8">
        <div className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/35 bg-[#080F22] p-6 md:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
          <SectionBackdrop section="recommended-track" variant="banner" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <GamificationIconContainer size="md" tone="lime">
                <AssetIcon name="verified-shield" size="md" glow="lime" />
              </GamificationIconContainer>
              <span className="text-xs font-semibold text-[#B6F36A]">
                {t({
                  en: 'Assessment Complete · Recommended Track Activated',
                  ar: 'اكتمل التقييم · تم تفعيل المسار المقترح',
                  fr: 'Évaluation terminée · Parcours recommandé activé',
                  es: 'Evaluación completada · Ruta recomendada activada',
                  de: 'Bewertung abgeschlossen · Empfohlener Pfad aktiviert',
                  tr: 'Değerlendirme Tamamlandı · Önerilen Yol Aktifleştirildi',
                })}
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#F3F4F6] mb-3 max-w-2xl">
              {t({
                en: `Your Recommended Track: ${primaryPath?.title ?? ''}`,
                ar: `مسارك المقترح: ${primaryPath?.title ?? ''}`,
                fr: `Votre parcours recommandé : ${primaryPath?.title ?? ''}`,
                es: `Tu ruta recomendada: ${primaryPath?.title ?? ''}`,
                de: `Dein empfohlener Pfad: ${primaryPath?.title ?? ''}`,
                tr: `Önerilen Yolun: ${primaryPath?.title ?? ''}`,
              })}
            </h1>
            <p className="text-sm md:text-base text-[#E5E7EB] leading-relaxed mb-6 max-w-2xl">
              {result.readinessSummary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/12">
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF] mb-1.5">
                  {t({
                    en: 'Weekly Target',
                    ar: 'الهدف الأسبوعي',
                    fr: 'Objectif hebdomadaire',
                    es: 'Meta semanal',
                    de: 'Wochenziel',
                    tr: 'Haftalık Hedef',
                  })}
                </p>
                <KitStatChip
                  icon="growth-chart"
                  label={`${result.weeklyTargetXp} ${ui.common.xp}`}
                  tone="lime"
                />
              </div>
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF] mb-1.5">
                  {t({
                    en: 'Difficulty Pacing',
                    ar: 'وتيرة الصعوبة',
                    fr: 'Niveau de rythme',
                    es: 'Nivel de ritmo',
                    de: 'Schwierigkeitstempo',
                    tr: 'Zorluk Temposu',
                  })}
                </p>
                <KitDifficultyBadge difficulty={result.answers.experienceLevel} />
              </div>
              <div className="rounded-xl bg-[#070B18]/75 border border-white/10 p-3.5">
                <p className="text-xs text-[#9CA3AF]">
                  {t({
                    en: 'Complementary Skill',
                    ar: 'المهارة المكمّلة',
                    fr: 'Compétence complémentaire',
                    es: 'Habilidad complementaria',
                    de: 'Ergänzender Skill',
                    tr: 'Tamamlayıcı Beceri',
                  })}
                </p>
                <p className="font-display text-sm font-semibold text-[#BAE6FD] mt-1">
                  {secondaryPath?.title}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
            {t({
              en: 'Recommended Starter Quests',
              ar: 'مهام البداية المقترحة',
              fr: 'Quêtes de départ recommandées',
              es: 'Misiones iniciales recomendadas',
              de: 'Empfohlene Starter-Quests',
              tr: 'Önerilen Başlangıç Görevleri',
            })}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {starterQuests.map((quest) => (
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

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="sq-btn-primary min-h-[46px] px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <span>
              {t({
                en: 'Go to Dashboard',
                ar: 'الانتقال إلى لوحة التحكم',
                fr: 'Aller au tableau de bord',
                es: 'Ir al panel',
                de: 'Zum Dashboard',
                tr: 'Panele Git',
              })}
            </span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setStep(1);
            }}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#161E31] hover:border-[#8B5CF6]/60 text-sm font-medium text-[#F3F4F6] transition-colors"
          >
            {t({
              en: 'Recalibrate Answers',
              ar: 'إعادة ضبط الإجابات',
              fr: 'Recalibrer les réponses',
              es: 'Recalibrar respuestas',
              de: 'Antworten neu kalibrieren',
              tr: 'Yanıtları Yeniden Kalibre Et',
            })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-6">
      <div className="relative rounded-3xl overflow-hidden border border-[#38BDF8]/25 bg-[#080D1F] p-5 sm:p-6">
        <SectionBackdrop section="assessment" variant="banner" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
              <span>{ui.nav.assessment}</span>
            </span>
            <span className="font-mono-num text-xs text-[#D1D5DB] tabular-nums">
              {t({
                en: `Step ${step} of 4 · ${progressPct}%`,
                ar: `الخطوة ${step} من 4 · ${progressPct}%`,
                fr: `Étape ${step} sur 4 · ${progressPct}%`,
                es: `Paso ${step} de 4 · ${progressPct}%`,
                de: `Schritt ${step} von 4 · ${progressPct}%`,
                tr: `Adım ${step} / 4 · %${progressPct}`,
              })}
            </span>
          </div>
          <XpProgressTrack variant="compact" percent={progressPct} />
        </div>
      </div>

      <div className="sq-card-cyan rounded-2xl p-6 md:p-8 space-y-6">
        {step === 1 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                {t({
                  en: 'What is your primary career goal right now?',
                  ar: 'ما هو هدفك المهني الأساسي حالياً؟',
                  fr: 'Quel est votre objectif professionnel principal ?',
                  es: '¿Cuál es tu objetivo profesional principal ahora?',
                  de: 'Was ist aktuell dein wichtigstes Karriereziel?',
                  tr: 'Şu anki temel kariyer hedefin nedir?',
                })}
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                {t({
                  en: 'This shapes the complementary track and starter project briefs we prioritize.',
                  ar: 'يحدّد هذا المسار المكمّل وموجزات المشاريع الأولية المقترحة لك.',
                  fr: 'Cela oriente le parcours complémentaire et les projets initiaux.',
                  es: 'Esto define la ruta complementaria y los proyectos iniciales.',
                  de: 'Dies bestimmt deinen ergänzenden Pfad und die ersten Projektbriefings.',
                  tr: 'Bu seçim tamamlayıcı yolu ve öncelikli başlangıç görevlerini belirler.',
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {CAREER_GOALS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCareerGoal(opt.id)}
                  className={`text-start rounded-xl border p-4 transition-colors ${
                    careerGoal === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">
                    {t(opt.title)}
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{t(opt.detail)}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                {t({
                  en: 'How would you describe your current experience level?',
                  ar: 'كيف تصف مستوى خبرتك الحالي؟',
                  fr: 'Comment décrivez-vous votre niveau actuel ?',
                  es: '¿Cómo describirías tu nivel de experiencia actual?',
                  de: 'Wie würdest du dein aktuelles Erfahrungsniveau beschreiben?',
                  tr: 'Mevcut deneyim seviyeni nasıl tanımlarsın?',
                })}
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                {t({
                  en: 'We match your starter quests to challenge you without overwhelming you.',
                  ar: 'نختار مهام البداية لتناسب مستواك وتطورك بثبات دون تعقيد زائد.',
                  fr: 'Nous adaptons vos quêtes de départ à votre niveau sans vous surcharger.',
                  es: 'Ajustamos tus misiones iniciales para retarte sin abrumarte.',
                  de: 'Wir passen deine Starter-Quests genau an dein aktuelles Niveau an.',
                  tr: 'Başlangıç görevlerini seni bunaltmadan geliştirecek şekilde seçiyoruz.',
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {EXPERIENCE_LEVELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExperienceLevel(opt.id)}
                  className={`text-start rounded-xl border p-4 transition-colors ${
                    experienceLevel === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">
                    {t(opt.title)}
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{t(opt.detail)}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                {t({
                  en: 'How much time can you dedicate each week?',
                  ar: 'كم ساعة يمكنك تخصيصها للتعلّم أسبوعياً؟',
                  fr: 'Combien de temps pouvez-vous consacrer chaque semaine ?',
                  es: '¿Cuánto tiempo puedes dedicar cada semana?',
                  de: 'Wie viel Zeit kannst du pro Woche einplanen?',
                  tr: 'Haftada ne kadar zaman ayırabilirsin?',
                })}
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                {t({
                  en: 'Sets a realistic weekly XP target on your SkillQuest dashboard.',
                  ar: 'يضبط هدف نقاط XP الأسبوعي الواقعي في لوحة التحكم الخاصة بك.',
                  fr: 'Définit un objectif hebdomadaire réaliste de XP sur votre tableau de bord.',
                  es: 'Establece una meta semanal realista de XP en tu panel.',
                  de: 'Legt ein realistisches wöchentliches XP-Ziel auf deinem Dashboard fest.',
                  tr: 'Panelindeki gerçekçi haftalık XP hedefini belirler.',
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {WEEKLY_HOURS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWeeklyHours(opt.id)}
                  className={`text-start rounded-xl border p-4 transition-colors ${
                    weeklyHours === opt.id
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                      : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                  }`}
                >
                  <p className="font-display text-base font-bold text-[#F3F4F6]">
                    {t(opt.title)}
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-1">{t(opt.detail)}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F3F4F6] mb-2">
                {t({
                  en: 'Which skill domain do you want to develop first?',
                  ar: 'أي منهج أو مجال مهاري ترغب في تطويره أولاً؟',
                  fr: 'Quel domaine souhaitez-vous développer en premier ?',
                  es: '¿Qué dominio de habilidades deseas desarrollar primero?',
                  de: 'Welchen Kompetenzbereich möchtest du zuerst entwickeln?',
                  tr: 'Öncelikle hangi beceri alanını geliştirmek istersin?',
                })}
              </h1>
              <p className="text-sm text-[#9CA3AF]">
                {t({
                  en: 'Pick your lead track—you can always explore all 10 curricula anytime.',
                  ar: 'اختر مسارك الأساسي الآن، ويمكنك استكشاف جميع المناهج العشرة في أي وقت.',
                  fr: 'Choisissez votre parcours principal — les 10 programmes restent accessibles.',
                  es: 'Elige tu ruta principal; puedes explorar los 10 currículos en cualquier momento.',
                  de: 'Wähle deinen Hauptpfad — alle 10 Lehrpläne stehen dir jederzeit offen.',
                  tr: 'Ana yolunu seç — istediğin zaman 10 müfredatın tamamını keşfedebilirsin.',
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pe-1">
              {localizedCategories.map((cat) => {
                const assetName = getCategoryAssetName(cat.id);
                const selected = focusCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFocusCategory(cat.id)}
                    className={`text-start rounded-xl border p-3.5 transition-colors flex items-start gap-3 ${
                      selected
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/20'
                        : 'border-white/10 bg-[#0D1322]/75 hover:border-[#8B5CF6]/45'
                    }`}
                  >
                    <GamificationIconContainer size="sm" tone={selected ? 'lime' : 'purple'}>
                      <AssetIcon name={assetName} size="sm" glow={selected ? 'lime' : 'purple'} />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold text-[#F3F4F6] truncate">
                          {cat.order}. {cat.name}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF] mt-0.5 line-clamp-2">
                        {cat.description}
                      </p>
                      <span className="inline-block font-mono-num text-[11px] text-[#B6F36A] mt-1 tabular-nums">
                        {cat.skillCount}{' '}
                        {t({
                          en: 'tracks',
                          ar: 'مسارات',
                          fr: 'modules',
                          es: 'rutas',
                          de: 'Pfade',
                          tr: 'dal',
                        })}{' '}
                        · {cat.questCount} {ui.common.questsLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate('dashboard') : setStep((step - 1) as 1 | 2 | 3))}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#8B5CF6]/30 bg-[#0D1322] hover:border-[#8B5CF6]/60 text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            <span>
              {step === 1
                ? t({
                    en: 'Skip to Dashboard',
                    ar: 'تخطي إلى لوحة التحكم',
                    fr: 'Passer au tableau de bord',
                    es: 'Saltar al panel',
                    de: 'Zum Dashboard',
                    tr: 'Panele Geç',
                  })
                : ui.common.back}
            </span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 2 | 3 | 4)}
              className="sq-btn-primary min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>
                {t({
                  en: 'Continue',
                  ar: 'متابعة',
                  fr: 'Continuer',
                  es: 'Continuar',
                  de: 'Weiter',
                  tr: 'Devam Et',
                })}
              </span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#B6F36A] hover:bg-[#a6e755] text-[#111827] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>
                {t({
                  en: 'Generate My Path',
                  ar: 'إنشاء مساري الآن',
                  fr: 'Générer mon parcours',
                  es: 'Generar mi ruta',
                  de: 'Meinen Pfad erstellen',
                  tr: 'Yolumu Oluştur',
                })}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-[#9CA3AF]">
        <Compass className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
        <span>
          {t({
            en: 'Deterministic rule-based path matching · Saved to your profile',
            ar: 'تخصيص ذكي للمسار حسب إجاباتك · يُحفظ تلقائياً في ملفك',
            fr: 'Correspondance intelligente de parcours · Enregistrée sur votre profil',
            es: 'Ajuste inteligente de ruta · Guardado en tu perfil',
            de: 'Regelbasiertes Pfad-Matching · In deinem Profil gespeichert',
            tr: 'Kural tabanlı yol eşleştirme · Profiline kaydedilir',
          })}
        </span>
      </div>
    </div>
  );
}

